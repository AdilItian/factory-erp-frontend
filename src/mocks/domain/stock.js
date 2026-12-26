import { conflict, invalid } from '../lib/http-error.js';
import { num, round, sumBy } from '../lib/numbers.js';

const balanceId = (itemId, storeId, batchId) => `${itemId}|${storeId}|${batchId}`;

function writeMovement(db, { batch, storeId, quantity, movementType, ref }) {
  const id = balanceId(batch.itemId, storeId, batch.id);
  const current = db.find('balances', id);
  const next = round(num(current?.quantity) + quantity, 4);

  if (next <= 0) {
    if (current) db.remove('balances', id);
  } else if (current) {
    db.update('balances', id, { quantity: next });
  } else {
    db.insert('balances', {
      id,
      itemId: batch.itemId,
      storeId,
      batchId: batch.id,
      quantity: next
    });
  }

  return db.insert('ledger', {
    at: db.timestamp(),
    movementType,
    itemId: batch.itemId,
    storeId,
    batchId: batch.id,
    quantity: round(quantity, 4),
    unitCost: batch.unitCost,
    value: round(quantity * batch.unitCost),
    refType: ref?.type ?? null,
    refId: ref?.id ?? null,
    refCode: ref?.code ?? null
  });
}

export function onHand(db, itemId, { storeId, storeTypes } = {}) {
  return round(
    sumBy(
      db.where('balances', (row) => {
        if (row.itemId !== itemId) return false;
        if (storeId && row.storeId !== storeId) return false;
        if (storeTypes) return storeTypes.includes(db.find('stores', row.storeId)?.type);
        return true;
      }),
      (row) => row.quantity
    ),
    4
  );
}

export function stockValue(db, test = () => true) {
  return round(
    sumBy(
      db.where('balances', test),
      (row) => row.quantity * num(db.find('batches', row.batchId)?.unitCost)
    )
  );
}

/** Adds stock as a new batch, which is the unit of tracing. */
export function receiveStock(db, input) {
  const quantity = num(input.quantity);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');
  const item = db.get('items', input.itemId, 'Item');
  db.get('stores', input.storeId, 'Store');

  const batch = db.insert('batches', {
    code: input.batchCode || db.nextCode('LOT'),
    itemId: item.id,
    receivedAt: db.timestamp(),
    quantity,
    unitCost: round(num(input.unitCost, num(item.purchasePrice)), 4),
    sourceType: input.ref?.type ?? 'OPENING',
    sourceId: input.ref?.id ?? null,
    sourceCode: input.ref?.code ?? null,
    supplierId: input.supplierId ?? null
  });
  writeMovement(db, { ...input, batch, quantity });
  return batch;
}

/** Takes stock oldest batch first. Returns the batches used. */
export function issueStock(db, { itemId, storeId, quantity: wanted, movementType, ref }) {
  const quantity = num(wanted);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');
  const item = db.get('items', itemId, 'Item');
  const store = db.get('stores', storeId, 'Store');
  const available = onHand(db, itemId, { storeId });
  if (available + 1e-6 < quantity) {
    throw conflict(
      `Not enough ${item.name} in ${store.name}: need ${round(quantity)}, have ${round(available)}`
    );
  }

  const used = [];
  let remaining = quantity;
  const rows = db.where('balances', (row) => row.itemId === itemId && row.storeId === storeId);
  for (const row of rows) {
    if (remaining <= 1e-6) break;
    const taken = Math.min(row.quantity, remaining);
    const batch = db.get('batches', row.batchId);
    writeMovement(db, { batch, storeId, quantity: -taken, movementType, ref });
    used.push({ itemId, batchId: batch.id, quantity: round(taken, 4), unitCost: batch.unitCost });
    remaining -= taken;
  }
  return used;
}

/** Returns issued batches to a store, for work that was cancelled. */
export function putBackStock(db, { used, storeId, ref }) {
  for (const { batchId, quantity } of used) {
    const batch = db.get('batches', batchId);
    writeMovement(db, { batch, storeId, quantity, movementType: 'PRODUCTION_RETURN', ref });
  }
}

export function transferStock(db, { itemId, fromStoreId, toStoreId, quantity, ref }) {
  if (fromStoreId === toStoreId) throw invalid('Choose two different stores');
  db.get('stores', toStoreId, 'Destination store');
  const used = issueStock(db, {
    itemId,
    storeId: fromStoreId,
    quantity,
    movementType: 'TRANSFER_OUT',
    ref
  });
  for (const entry of used) {
    writeMovement(db, {
      batch: db.get('batches', entry.batchId),
      storeId: toStoreId,
      quantity: entry.quantity,
      movementType: 'TRANSFER_IN',
      ref
    });
  }
  return used;
}

export const costOf = (used) => round(sumBy(used, (row) => row.quantity * row.unitCost));

/** The store of a type at a site, or the first one of that type anywhere. */
export function storeOfType(db, type, locationId) {
  const stores = db.where('stores', (row) => row.type === type && row.isActive !== false);
  const store = stores.find((row) => row.locationId === locationId) ?? stores[0];
  if (!store) throw conflict(`Create a ${type.toLowerCase().replace('_', ' ')} store first`);
  return store;
}
