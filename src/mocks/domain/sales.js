import { conflict, invalid } from '../lib/http-error.js';
import { addDays, dayOf } from '../lib/dates.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { logActivity } from './activity.js';
import { notify } from './notify.js';
import { currentUser, peopleFor } from './people.js';
import { activeBom, cancelWorkOrder, createWorkOrder, isOpenWorkOrder } from './production.js';
import { costOf, issueStock, onHand, storeOfType } from './stock.js';

const OPEN = ['CONFIRMED', 'PARTIALLY_DELIVERED'];

export const isOpenSale = (order) => OPEN.includes(order.status);
export const isLate = (db, order) =>
  isOpenSale(order) && Boolean(order.dueDate) && order.dueDate < dayOf(db.now());
export const salesTotal = (order) =>
  round(sumBy(order.lines ?? [], (row) => num(row.quantity) * num(row.unitPrice)));
export const lineOpen = (line) => Math.max(0, num(line.quantity) - num(line.deliveredQty));
export const invoiceDue = (invoice) => round(invoice.total - num(invoice.paidAmount));

const freeStock = (db, itemId) => onHand(db, itemId, { storeTypes: ['FINISHED_GOODS'] });

export function buildSalesLine(db, input) {
  const item = db.get('items', input.itemId, 'Item');
  const quantity = num(input.quantity);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');
  return {
    id: db.nextId('soLine'),
    itemId: item.id,
    variant: input.variant ?? '',
    quantity,
    unitPrice: num(input.unitPrice, num(item.salesPrice)),
    deliveredQty: 0
  };
}

export function createSalesOrder(db, input) {
  const customer = db.get('customers', input.customerId, 'Customer');
  const order = db.insert('salesOrders', {
    code: db.nextCode('SO'),
    status: 'DRAFT',
    customerId: customer.id,
    locationId: input.locationId ?? db.where('locations', (row) => row.type === 'FACTORY')[0]?.id,
    shipToId: input.shipToId ?? null,
    orderDate: input.orderDate || dayOf(db.now()),
    dueDate: input.dueDate ?? '',
    notes: input.notes ?? '',
    createdById: currentUser(db)?.id ?? null,
    lines: (input.lines ?? []).map((line) => buildSalesLine(db, line))
  });
  logActivity(db, {
    action: 'CREATED',
    entity: 'salesOrders',
    entityId: order.id,
    code: order.code,
    message: `Order received from ${customer.name}`
  });
  return order;
}

/** Quantity of an item other open orders are already waiting for. */
function promisedElsewhere(db, itemId, orderId) {
  return sumBy(
    db.where('salesOrders', (row) => isOpenSale(row) && row.id !== orderId),
    (order) =>
      sumBy(
        order.lines.filter((row) => row.itemId === itemId),
        lineOpen
      )
  );
}

const incomingFor = (db, test) =>
  sumBy(
    db.where('workOrders', (row) => isOpenWorkOrder(row) && test(row)),
    (row) => num(row.quantity) - num(row.completedQty)
  );

/** Creates work orders for whatever stock and running production cannot cover. */
export function planProduction(db, id) {
  const order = db.get('salesOrders', id, 'Sales order');
  if (!isOpenSale(order)) throw conflict('Confirm the order before planning production');
  const created = [];
  for (const line of order.lines) {
    const free = Math.max(0, freeStock(db, line.itemId) - promisedElsewhere(db, line.itemId, id));
    const planned = incomingFor(db, (row) => row.salesOrderLineId === line.id);
    const missing = Math.ceil(lineOpen(line) - free - planned);
    if (missing <= 0 || !activeBom(db, line.itemId)) continue;
    created.push(
      createWorkOrder(db, {
        itemId: line.itemId,
        quantity: missing,
        locationId: order.locationId,
        salesOrderId: order.id,
        salesOrderLineId: line.id,
        dueDate: order.dueDate ? addDays(order.dueDate, -3) : '',
        notes: line.variant
      })
    );
  }
  return created;
}

export function setSalesStatus(db, id, status) {
  const order = db.get('salesOrders', id, 'Sales order');
  if (status === 'SHIPPED' || status === 'DELIVERED') return deliverSalesOrder(db, id);
  const allowed =
    (status === 'CONFIRMED' && order.status === 'DRAFT') ||
    (status === 'CANCELLED' && ['DRAFT', 'CONFIRMED'].includes(order.status)) ||
    (status === 'CLOSED' && order.status === 'DELIVERED');
  if (!allowed) throw conflict('That step is not possible from the current status');
  if (status === 'CONFIRMED' && !order.lines.length) {
    throw conflict('Add at least one product before confirming');
  }
  db.update('salesOrders', id, {
    status,
    ...(status === 'CONFIRMED' ? { confirmedAt: db.timestamp() } : {})
  });
  logActivity(db, {
    action: status,
    entity: 'salesOrders',
    entityId: id,
    code: order.code,
    message: `Order ${status.toLowerCase()}`
  });
  if (status === 'CONFIRMED') {
    planProduction(db, id);
    notify(db, {
      to: { role: 'role-manager' },
      kind: 'PLAN_ORDER',
      entity: 'salesOrders',
      entityId: id,
      title: `New order ${order.code}`,
      message: `${db.find('customers', order.customerId)?.name} is waiting. Open it and send the job to the floor.`
    });
  }
  if (status === 'CANCELLED') {
    for (const row of db.where('workOrders', (wo) => wo.salesOrderId === id)) {
      if (['DRAFT', 'RELEASED'].includes(row.status)) {
        cancelWorkOrder(db, row.id);
      }
    }
  }
  return order;
}

/** Ships goods and raises the invoice. Without lines it ships everything still open. */
export function deliverSalesOrder(db, id, input = {}) {
  const order = db.get('salesOrders', id, 'Sales order');
  if (!isOpenSale(order)) throw conflict('Only a confirmed order can be delivered');
  const requested = new Map((input.lines ?? []).map((row) => [row.lineId, num(row.quantity)]));
  const leaving = order.lines
    .map((line) => ({
      line,
      quantity: input.lines ? (requested.get(line.id) ?? 0) : lineOpen(line)
    }))
    .filter((row) => row.quantity > 0);
  if (!leaving.length) throw invalid('Enter at least one quantity to deliver');

  const store = storeOfType(db, 'FINISHED_GOODS', order.locationId);
  const needed = new Map();
  for (const { line, quantity } of leaving) {
    if (quantity > lineOpen(line)) throw conflict(`Only ${lineOpen(line)} is left to deliver`);
    needed.set(line.itemId, (needed.get(line.itemId) ?? 0) + quantity);
  }
  for (const [itemId, quantity] of needed) {
    const ready = onHand(db, itemId, { storeId: store.id });
    if (ready < quantity) {
      const name = db.find('items', itemId)?.name;
      throw conflict(`Only ${ready} ${name} ready in ${store.name}, ${quantity} needed`);
    }
  }

  const code = db.nextCode('DN');
  const delivery = db.insert('deliveries', {
    code,
    salesOrderId: order.id,
    customerId: order.customerId,
    date: dayOf(db.now()),
    vehicleNo: input.vehicleNo ?? '',
    driverName: input.driverName ?? '',
    lines: []
  });
  for (const { line, quantity } of leaving) {
    const batches = issueStock(db, {
      itemId: line.itemId,
      storeId: store.id,
      quantity,
      movementType: 'SALES_DELIVERY',
      ref: { type: 'SALES_ORDER', id: order.id, code: order.code }
    });
    delivery.lines.push({
      id: db.nextId('dnLine'),
      lineId: line.id,
      itemId: line.itemId,
      quantity,
      unitPrice: line.unitPrice,
      cost: costOf(batches),
      batches
    });
    line.deliveredQty += quantity;
  }

  const customer = db.find('customers', order.customerId);
  const total = round(sumBy(delivery.lines, (row) => row.quantity * row.unitPrice));
  const invoice = db.insert('invoices', {
    code: db.nextCode('INV'),
    salesOrderId: order.id,
    deliveryId: delivery.id,
    customerId: order.customerId,
    date: delivery.date,
    dueDate: addDays(delivery.date, num(customer?.creditDays, 30)),
    total,
    cost: round(sumBy(delivery.lines, (row) => row.cost)),
    paidAmount: 0
  });
  const complete = order.lines.every((row) => lineOpen(row) === 0);
  db.update('salesOrders', id, {
    status: complete ? 'DELIVERED' : 'PARTIALLY_DELIVERED',
    ...(complete ? { deliveredAt: db.timestamp() } : {})
  });
  logActivity(db, {
    action: 'DELIVERED',
    entity: 'salesOrders',
    entityId: id,
    code: order.code,
    message: `Delivered on ${code}, invoice ${invoice.code}`
  });
  notify(db, {
    to: { role: 'role-accounts', desk: 'invoices' },
    kind: 'COLLECT_PAYMENT',
    entity: 'invoices',
    entityId: invoice.id,
    title: `Collect PKR ${total.toLocaleString('en-GB')}`,
    message: `${invoice.code} for ${customer?.name}. Record the payment when it arrives.`
  });
  return order;
}

export function payInvoice(db, id, input) {
  const invoice = db.get('invoices', id, 'Invoice');
  const amount = num(input.amount);
  if (amount <= 0) throw invalid('Enter an amount');
  if (amount > invoiceDue(invoice) + 0.01) throw conflict(`Only ${invoiceDue(invoice)} is due`);
  db.insert('payments', {
    code: db.nextCode('PAY'),
    direction: 'IN',
    partyId: invoice.customerId,
    invoiceId: id,
    amount: round(amount),
    method: input.method || 'BANK',
    reference: input.reference ?? '',
    date: input.date || dayOf(db.now())
  });
  logActivity(db, {
    action: 'PAID',
    entity: 'salesOrders',
    entityId: invoice.salesOrderId,
    code: invoice.code,
    message: `Payment of PKR ${round(amount).toLocaleString('en-GB')} received`
  });
  const sale = db.find('salesOrders', invoice.salesOrderId);
  notify(db, {
    to: [...peopleFor(db, { role: 'role-owner' }), sale?.createdById],
    kind: 'CUSTOMER_PAID',
    entity: 'salesOrders',
    entityId: invoice.salesOrderId,
    title: `${db.find('customers', invoice.customerId)?.name} paid`,
    message: `PKR ${round(amount).toLocaleString('en-GB')} received for ${invoice.code}.`
  });
  return db.update('invoices', id, { paidAmount: round(invoice.paidAmount + amount) });
}
