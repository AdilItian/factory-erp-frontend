import { addDays, dayOf } from '../lib/dates.js';
import { conflict, invalid } from '../lib/http-error.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { activeBom, issuedTo, materialCheck, outstandingFor } from './production.js';
import { createPurchaseOrder, onOrderQty } from './purchasing.js';
import { onHand } from './stock.js';

const MATERIAL_TYPES = ['RAW_MATERIAL', 'PACKAGING', 'CONSUMABLE'];

/** Materials promised to work orders that have not started. */
function reservedByItem(db, exceptOrderId) {
  const totals = new Map();
  const waiting = db.where(
    'workOrders',
    (row) => ['DRAFT', 'RELEASED'].includes(row.status) && row.id !== exceptOrderId
  );
  for (const order of waiting) {
    for (const row of outstandingFor(db, order)) {
      totals.set(row.itemId, (totals.get(row.itemId) ?? 0) + row.required);
    }
  }
  return totals;
}

export function suggestedQty(item, deficit) {
  const lot = Math.max(1, num(item.orderMultiple, 1));
  return Math.ceil(Math.max(deficit, num(item.reorderQty)) / lot) * lot;
}

/** Stock, commitments and incoming goods for every material. */
export function materialPlan(db) {
  const reserved = reservedByItem(db);
  return db
    .where('items', (row) => MATERIAL_TYPES.includes(row.type) && row.isActive !== false)
    .map((item) => {
      const available = onHand(db, item.id, { storeTypes: ['RAW', 'PACKAGING'] });
      const needed = round(reserved.get(item.id) ?? 0, 2);
      const onOrder = round(onOrderQty(db, item.id), 2);
      const projected = round(available + onOrder - needed, 2);
      const reorderLevel = num(item.reorderLevel);
      const status = available < needed ? 'SHORT' : available <= reorderLevel ? 'LOW' : 'OK';
      return {
        id: item.id,
        itemId: item.id,
        supplierId: item.supplierId ?? null,
        onHand: available,
        reserved: needed,
        onOrder,
        projected,
        reorderLevel,
        status,
        suggestedQty: projected < reorderLevel ? suggestedQty(item, reorderLevel - projected) : 0
      };
    });
}

/**
 * "Can we make 500 of these?" Pass `workOrderId` when asking for an existing job,
 * so its own materials are not counted as promised to someone else.
 */
export function checkBuild(db, { itemId, quantity: wanted, workOrderId }) {
  const item = db.get('items', itemId, 'Product');
  const quantity = num(wanted);
  if (quantity <= 0) throw invalid('Enter a quantity');
  const bom = activeBom(db, item.id);
  if (!bom) throw conflict(`${item.name} has no recipe yet. Add one first.`);

  const reserved = reservedByItem(db, workOrderId);
  const job = db.find('workOrders', workOrderId);
  const materials = materialCheck(db, bom.id, quantity).map((row) => {
    const material = db.get('items', row.itemId);
    const free = round(Math.max(0, row.available - (reserved.get(row.itemId) ?? 0)), 3);
    const issued = job ? issuedTo(job, row.itemId) : 0;
    return {
      ...row,
      issued,
      reserved: round(reserved.get(row.itemId) ?? 0, 3),
      free,
      onOrder: round(onOrderQty(db, row.itemId), 2),
      shortage: round(Math.max(0, row.required - issued - free), 3),
      cost: round(row.required * num(material.purchasePrice)),
      leadTimeDays: num(material.leadTimeDays)
    };
  });
  const short = materials.filter((row) => row.shortage > 0);
  const possible = materials.map((row) =>
    row.required ? Math.floor(((row.free + row.issued) / row.required) * quantity) : quantity
  );
  const labour = sumBy(
    bom.routing ?? [],
    (row) => db.find('workCenters', row.workCenterId)?.costPerUnit
  );
  const materialCost = sumBy(materials, (row) => row.cost);

  return {
    itemId: item.id,
    bomId: bom.id,
    quantity,
    canMake: short.length === 0,
    maxNow: possible.length ? Math.max(0, Math.min(...possible)) : 0,
    materials,
    materialCost: round(materialCost),
    labourCost: round(labour * quantity),
    unitCost: round(materialCost / quantity + labour),
    earliestStart: short.length
      ? addDays(db.now(), Math.max(...short.map((row) => row.leadTimeDays)))
      : dayOf(db.now())
  };
}

/** Drafts one purchase order per supplier for the given materials. */
export function draftPurchases(db, { lines = [] }) {
  const bySupplier = new Map();
  for (const line of lines) {
    const item = db.get('items', line.itemId, 'Material');
    if (num(line.quantity) <= 0) continue;
    const supplierId = line.supplierId ?? item.supplierId;
    if (!supplierId) throw conflict(`Choose a supplier for ${item.name} first`);
    bySupplier.set(supplierId, [
      ...(bySupplier.get(supplierId) ?? []),
      { itemId: item.id, quantity: suggestedQty(item, num(line.quantity)) }
    ]);
  }
  if (!bySupplier.size) throw invalid('Nothing needs to be ordered');

  return [...bySupplier].map(([supplierId, orderLines]) => {
    const lead = Math.max(
      ...orderLines.map((row) => num(db.find('items', row.itemId)?.leadTimeDays, 7))
    );
    return createPurchaseOrder(db, {
      supplierId,
      lines: orderLines,
      expectedDate: addDays(db.now(), lead)
    });
  });
}
