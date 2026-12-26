import { conflict, invalid } from '../lib/http-error.js';
import { dayOf } from '../lib/dates.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { logActivity } from './activity.js';
import { notify } from './notify.js';
import { peopleFor } from './people.js';
import { receiveStock, storeOfType } from './stock.js';

const STEPS = {
  DRAFT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['RECEIVED', 'CANCELLED'],
  RECEIVED: ['CLOSED']
};

export const orderTotal = (order) =>
  round(sumBy(order.lines ?? [], (row) => num(row.quantity) * num(row.unitPrice)));

export const receivedValue = (order) =>
  round(sumBy(order.lines ?? [], (row) => num(row.receivedQty) * num(row.unitPrice)));

export const purchaseDue = (order) => round(receivedValue(order) - num(order.paidAmount));

export const isOpenPurchase = (order) =>
  order.status === 'CONFIRMED' || order.status === 'PARTIALLY_RECEIVED';

/** Confirmed but not yet delivered by suppliers. */
export function onOrderQty(db, itemId) {
  return sumBy(db.where('purchaseOrders', isOpenPurchase), (order) =>
    sumBy(
      order.lines.filter((row) => row.itemId === itemId),
      (row) => num(row.quantity) - num(row.receivedQty)
    )
  );
}

export function buildPurchaseLine(db, input) {
  const item = db.get('items', input.itemId, 'Item');
  const quantity = num(input.quantity);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');
  return {
    id: db.nextId('poLine'),
    itemId: item.id,
    quantity,
    unitPrice: num(input.unitPrice, num(item.purchasePrice)),
    receivedQty: 0
  };
}

export function createPurchaseOrder(db, input) {
  const supplier = db.get('suppliers', input.supplierId, 'Supplier');
  const order = db.insert('purchaseOrders', {
    code: db.nextCode('PO'),
    status: 'DRAFT',
    supplierId: supplier.id,
    locationId: input.locationId ?? db.where('locations', (row) => row.type === 'FACTORY')[0]?.id,
    orderDate: input.orderDate || dayOf(db.now()),
    expectedDate: input.expectedDate ?? '',
    notes: input.notes ?? '',
    lines: (input.lines ?? []).map((line) => buildPurchaseLine(db, line)),
    paidAmount: 0
  });
  logActivity(db, {
    action: 'CREATED',
    entity: 'purchaseOrders',
    entityId: order.id,
    code: order.code,
    message: `Purchase order to ${supplier.name}`
  });
  return order;
}

/** Books goods in: receipt note, batches, stock and the order's received quantities. */
export function receivePurchaseOrder(db, id, input = {}) {
  const order = db.get('purchaseOrders', id, 'Purchase order');
  if (!isOpenPurchase(order)) throw conflict('Confirm the purchase order before receiving goods');

  const requested = new Map((input.lines ?? []).map((row) => [row.lineId, num(row.quantity)]));
  const arriving = order.lines
    .map((line) => {
      const open = round(line.quantity - line.receivedQty, 4);
      return { line, open, quantity: input.lines ? (requested.get(line.id) ?? 0) : open };
    })
    .filter((row) => row.quantity > 0);
  if (!arriving.length) throw invalid('Enter at least one received quantity');
  const over = arriving.find((row) => row.quantity > row.open + 1e-6);
  if (over) throw conflict(`Only ${over.open} is still expected on that line`);

  const storeId = input.storeId ?? storeOfType(db, 'RAW', order.locationId).id;
  const receipt = db.insert('mrns', {
    code: db.nextCode('MRN'),
    status: 'POSTED',
    docDate: dayOf(db.now()),
    storeId,
    supplierId: order.supplierId,
    purchaseOrderId: order.id,
    reference: order.code,
    notes: input.notes ?? '',
    lines: arriving.map(({ line, quantity }) => ({
      id: db.nextId('mrnLine'),
      itemId: line.itemId,
      quantity
    }))
  });
  for (const { line, quantity } of arriving) {
    receiveStock(db, {
      itemId: line.itemId,
      storeId,
      quantity,
      unitCost: line.unitPrice,
      movementType: 'PURCHASE_RECEIPT',
      supplierId: order.supplierId,
      ref: { type: 'PURCHASE_ORDER', id: order.id, code: order.code }
    });
    line.receivedQty = round(line.receivedQty + quantity, 4);
  }

  const complete = order.lines.every((row) => row.receivedQty >= row.quantity - 1e-6);
  db.update('purchaseOrders', id, {
    status: complete ? 'RECEIVED' : 'PARTIALLY_RECEIVED',
    ...(complete ? { receivedAt: db.timestamp() } : {})
  });
  logActivity(db, {
    action: 'RECEIVED',
    entity: 'purchaseOrders',
    entityId: id,
    code: order.code,
    message: `Goods received on ${receipt.code}`
  });
  announceReceipt(db, order);
  return order;
}

/** Accounts hear about the bill, and whoever was waiting hears that the goods are here. */
function announceReceipt(db, order) {
  const supplier = db.find('suppliers', order.supplierId)?.name;
  notify(db, {
    to: { role: 'role-accounts', desk: 'bills' },
    kind: 'PAY_SUPPLIER',
    entity: 'purchaseOrders',
    entityId: order.id,
    title: `New bill from ${supplier}`,
    message: `PKR ${purchaseDue(order).toLocaleString('en-GB')} for goods received on ${order.code}.`
  });
  const arrived = new Set(
    order.lines.filter((row) => row.receivedQty > 0).map((row) => row.itemId)
  );
  const waiting = db.where(
    'materialRequests',
    (row) =>
      ['REQUESTED', 'PARTLY_ISSUED'].includes(row.status) &&
      row.lines.some((line) => line.issuedQty < line.quantity && arrived.has(line.itemId))
  );
  for (const request of waiting) {
    notify(db, {
      to: [request.requestedById, ...peopleFor(db, { role: 'role-buyer' })],
      kind: 'GOODS_ARRIVED',
      entity: 'materialRequests',
      entityId: request.id,
      title: `Goods from ${supplier} have arrived`,
      message: `The store can now issue them for ${request.code}.`
    });
  }
}

export function setPurchaseStatus(db, id, status) {
  const order = db.get('purchaseOrders', id, 'Purchase order');
  if (status === 'RECEIVED') return receivePurchaseOrder(db, id);
  if (!STEPS[order.status]?.includes(status)) {
    throw conflict('That step is not possible from the current status');
  }
  if (status === 'CONFIRMED' && !order.lines.length) {
    throw conflict('Add at least one line before confirming');
  }
  logActivity(db, {
    action: status,
    entity: 'purchaseOrders',
    entityId: id,
    code: order.code,
    message: `Purchase order ${status.toLowerCase()}`
  });
  if (status === 'CONFIRMED') {
    notify(db, {
      to: { role: 'role-store', storeId: storeOfType(db, 'RAW', order.locationId).id },
      kind: 'EXPECT_DELIVERY',
      entity: 'purchaseOrders',
      entityId: id,
      title: `Delivery coming from ${db.find('suppliers', order.supplierId)?.name}`,
      message: `${order.code}. Count the goods and record them when the truck arrives.`
    });
  }
  return db.update('purchaseOrders', id, { status });
}

export function payPurchaseOrder(db, id, input) {
  const order = db.get('purchaseOrders', id, 'Purchase order');
  const amount = num(input.amount);
  if (amount <= 0) throw invalid('Enter an amount');
  if (amount > purchaseDue(order) + 0.01) throw conflict(`Only ${purchaseDue(order)} is due`);
  db.insert('payments', {
    code: db.nextCode('PAY'),
    direction: 'OUT',
    partyId: order.supplierId,
    purchaseOrderId: id,
    amount: round(amount),
    method: input.method || 'BANK',
    reference: input.reference ?? '',
    date: input.date || dayOf(db.now())
  });
  logActivity(db, {
    action: 'PAID',
    entity: 'purchaseOrders',
    entityId: id,
    code: order.code,
    message: `Supplier payment of PKR ${round(amount).toLocaleString('en-GB')}`
  });
  return db.update('purchaseOrders', id, { paidAmount: round(order.paidAmount + amount) });
}
