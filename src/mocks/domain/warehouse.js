import { conflict, invalid } from '../lib/http-error.js';
import { dayOf } from '../lib/dates.js';
import { num } from '../lib/numbers.js';
import { logActivity } from './activity.js';
import { issueStock, onHand, receiveStock, transferStock } from './stock.js';

/** URL root and table for each warehouse document. */
export const WAREHOUSE_DOCS = {
  mrns: { prefix: 'MRN', label: 'Material receipt' },
  mins: { prefix: 'MIN', label: 'Material issue' },
  transfers: { prefix: 'MTN', label: 'Stock transfer' },
  returns: { prefix: 'MRR', label: 'Supplier return' }
};

function buildLine(db, input) {
  const item = db.get('items', input.itemId, 'Item');
  if (num(input.quantity) <= 0) throw invalid('Quantity must be more than zero');
  return { id: db.nextId('docLine'), itemId: item.id, quantity: num(input.quantity) };
}

function draft(db, table, id) {
  const doc = db.get(table, id, 'Document');
  if (doc.status !== 'DRAFT') {
    throw conflict('Posted documents cannot be changed. Use a return or an adjustment instead.');
  }
  return doc;
}

export function createDocument(db, table, input) {
  return db.insert(table, {
    ...input,
    code: input.code || db.nextCode(WAREHOUSE_DOCS[table].prefix),
    status: 'DRAFT',
    docDate: input.docDate || dayOf(db.now()),
    lines: (input.lines ?? []).map((line) => buildLine(db, line))
  });
}

export function updateDocument(db, table, id, input) {
  draft(db, table, id);
  const { lines: _lines, status: _status, ...changes } = input;
  return db.update(table, id, changes);
}

export function addDocumentLine(db, table, id, input) {
  const doc = draft(db, table, id);
  return db.update(table, id, { lines: [...doc.lines, buildLine(db, input)] });
}

export function removeDocumentLine(db, table, id, lineId) {
  const doc = draft(db, table, id);
  return db.update(table, id, { lines: doc.lines.filter((row) => row.id !== lineId) });
}

export function removeDocument(db, table, id) {
  draft(db, table, id);
  return db.remove(table, id);
}

function assertAvailable(db, storeId, lines) {
  const totals = new Map();
  for (const line of lines) totals.set(line.itemId, (totals.get(line.itemId) ?? 0) + line.quantity);
  for (const [itemId, quantity] of totals) {
    const available = onHand(db, itemId, { storeId });
    if (available < quantity) {
      throw conflict(
        `Only ${available} ${db.find('items', itemId)?.name} in that store, ${quantity} needed`
      );
    }
  }
}

function moveStock(db, table, doc) {
  const ref = { type: WAREHOUSE_DOCS[table].prefix, id: doc.id, code: doc.code };
  if (table !== 'mrns') assertAvailable(db, doc.storeId ?? doc.fromStoreId, doc.lines);
  for (const { itemId, quantity } of doc.lines) {
    if (table === 'mrns') {
      receiveStock(db, {
        itemId,
        quantity,
        storeId: doc.storeId,
        supplierId: doc.supplierId,
        movementType: 'PURCHASE_RECEIPT',
        ref
      });
    } else if (table === 'transfers') {
      transferStock(db, {
        itemId,
        quantity,
        fromStoreId: doc.fromStoreId,
        toStoreId: doc.toStoreId,
        ref
      });
    } else {
      issueStock(db, {
        itemId,
        quantity,
        storeId: doc.storeId,
        movementType: table === 'mins' ? 'MATERIAL_ISSUE' : 'SUPPLIER_RETURN',
        ref
      });
    }
  }
}

export function setDocumentStatus(db, table, id, status) {
  const doc = db.get(table, id, 'Document');
  if (status === 'POSTED') {
    draft(db, table, id);
    if (!doc.lines.length) throw conflict('Add at least one line before posting');
    moveStock(db, table, doc);
    logActivity(db, {
      action: 'POSTED',
      entity: table,
      entityId: id,
      code: doc.code,
      message: `${WAREHOUSE_DOCS[table].label} posted`
    });
  } else if (status !== 'CLOSED' || doc.status !== 'POSTED') {
    throw conflict('That step is not possible from the current status');
  }
  return db.update(table, id, { status });
}
