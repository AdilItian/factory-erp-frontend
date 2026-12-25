import { conflict, invalid, notFound } from '../lib/http-error.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { costOf, issueStock, onHand, receiveStock, storeOfType } from './stock.js';

const outletStore = (db, locationId) => {
  const store = db.where(
    'stores',
    (row) => row.locationId === locationId && row.type === 'OUTLET_FLOOR'
  )[0];
  return store ?? storeOfType(db, 'OUTLET_FLOOR', locationId);
};

const nextOutletCode = (db, prefix, location) =>
  db.nextCode(`${prefix}-${String(location.code).replace(/^OUT-/, '')}`);

export function sellableItems(db) {
  return db.where('items', (row) => row.type === 'FINISHED_GOOD' && row.isActive !== false);
}

function buildLine(db, input) {
  const item = db.get('items', input.itemId, 'Item');
  const quantity = num(input.quantity);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');
  const unitPrice = num(input.unitPrice, num(item.retailPrice));
  return {
    id: db.nextId('posLine'),
    itemId: item.id,
    quantity,
    unitPrice,
    lineTotal: round(quantity * unitPrice)
  };
}

export function createSale(db, input) {
  const location = db.get('locations', input.locationId, 'Outlet');
  const lines = (input.lines ?? []).map((line) => buildLine(db, line));
  if (!lines.length) throw invalid('Add at least one product');
  const store = outletStore(db, location.id);
  for (const line of lines) {
    const ready = onHand(db, line.itemId, { storeId: store.id });
    if (ready < line.quantity) {
      throw conflict(
        `Only ${ready} ${db.find('items', line.itemId).name} left at ${location.name}`
      );
    }
  }

  const subtotal = round(sumBy(lines, (row) => row.lineTotal));
  const byPercent = input.discountType === 'percent';
  const discountValue = Math.max(0, num(input.discountValue));
  const discount = round(
    Math.min(subtotal, byPercent ? (subtotal * Math.min(100, discountValue)) / 100 : discountValue)
  );
  const total = round(subtotal - discount);
  const tendered = num(input.tendered) || total;
  if (tendered < total) throw invalid('The amount received is less than the total');

  const code = nextOutletCode(db, 'POS', location);
  const id = db.nextId('posSales');
  const used = lines.flatMap((line) =>
    issueStock(db, {
      itemId: line.itemId,
      storeId: store.id,
      quantity: line.quantity,
      movementType: 'POS_SALE',
      ref: { type: 'POS_SALE', id, code }
    })
  );
  return db.insert('posSales', {
    id,
    code,
    status: 'COMPLETED',
    locationId: location.id,
    paymentMethod: input.paymentMethod || 'CASH',
    lines,
    subtotal,
    discount,
    discountType: byPercent ? 'percent' : 'amount',
    discountValue,
    discountPercent: byPercent ? Math.min(100, discountValue) : null,
    total,
    cost: costOf(used),
    tendered,
    change: round(tendered - total),
    notes: input.notes ?? '',
    soldAt: db.timestamp()
  });
}

/** Puts goods back on the outlet shelf at the cost they were sold at. */
function restock(db, sale, lines, ref) {
  const units = sumBy(sale.lines, (row) => row.quantity);
  for (const line of lines) {
    receiveStock(db, {
      itemId: line.itemId,
      storeId: outletStore(db, sale.locationId).id,
      quantity: line.quantity,
      unitCost: units ? sale.cost / units : 0,
      movementType: 'CUSTOMER_RETURN',
      ref
    });
  }
}

export function voidSale(db, id) {
  const sale = db.get('posSales', id, 'Sale');
  if (sale.status !== 'COMPLETED') throw conflict('This sale is already voided');
  if (db.where('posReturns', (row) => row.saleId === id && row.status === 'REFUNDED').length) {
    throw conflict('Part of this sale was refunded, so it cannot be voided');
  }
  restock(db, sale, sale.lines, { type: 'POS_SALE', id, code: sale.code });
  return db.update('posSales', id, { status: 'VOIDED' });
}

const refundTotal = (lines) => round(sumBy(lines, (row) => row.lineTotal));

function openReturn(db, id) {
  const doc = db.get('posReturns', id, 'Return');
  if (doc.status === 'REFUNDED') throw conflict('Refunded returns cannot be edited');
  return doc;
}

export function createReturn(db, input) {
  const sale = db.find('posSales', input.saleId);
  if (!sale) throw notFound('Original sale');
  if (sale.status === 'VOIDED') throw conflict('Cannot return a voided sale');
  const location = db.get('locations', sale.locationId);
  const lines = (input.lines?.length ? input.lines : sale.lines).map((line) => buildLine(db, line));
  return db.insert('posReturns', {
    code: nextOutletCode(db, 'RET', location),
    status: 'DRAFT',
    saleId: sale.id,
    saleCode: sale.code,
    locationId: sale.locationId,
    reason: input.reason || 'OTHER',
    refundMethod: input.refundMethod || sale.paymentMethod,
    notes: input.notes ?? '',
    returnedAt: null,
    lines,
    refundTotal: refundTotal(lines)
  });
}

export function updateReturn(db, id, input) {
  const doc = openReturn(db, id);
  const lines = input.lines ? input.lines.map((line) => buildLine(db, line)) : doc.lines;
  return db.update('posReturns', id, { ...input, lines, refundTotal: refundTotal(lines) });
}

export function setReturnLines(db, id, change) {
  const lines = change(openReturn(db, id).lines, (input) => buildLine(db, input));
  return db.update('posReturns', id, { lines, refundTotal: refundTotal(lines) });
}

export function completeReturn(db, id) {
  const doc = openReturn(db, id);
  if (!doc.lines.length) throw conflict('Add at least one return line before refunding');
  const sale = db.get('posSales', doc.saleId, 'Original sale');
  const earlier = db
    .where('posReturns', (row) => row.saleId === sale.id && row.status === 'REFUNDED')
    .flatMap((row) => row.lines);
  const count = (rows, itemId) =>
    sumBy(
      rows.filter((row) => row.itemId === itemId),
      (row) => row.quantity
    );
  for (const { itemId } of doc.lines) {
    if (count(doc.lines, itemId) + count(earlier, itemId) > count(sale.lines, itemId)) {
      throw conflict('That is more than the customer bought on this sale');
    }
  }
  restock(db, sale, doc.lines, { type: 'POS_RETURN', id, code: doc.code });
  return db.update('posReturns', id, { status: 'REFUNDED', returnedAt: db.timestamp() });
}
