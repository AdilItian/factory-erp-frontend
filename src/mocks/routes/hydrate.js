import { dayOf } from '../lib/dates.js';
import { round, sumBy, num } from '../lib/numbers.js';
import { isOpenRequest, requestLines, toBuy } from '../domain/material-requests.js';
import { requirementsFor, stageAvailable, workOrderProgress } from '../domain/production.js';
import { orderTotal, purchaseDue, receivedValue } from '../domain/purchasing.js';
import { invoiceDue, salesTotal } from '../domain/sales.js';
import { onHand, stockValue } from '../domain/stock.js';
import { trackSalesOrder } from '../domain/tracking.js';

/** Short form of a related record, enough to label and link it. */
export function ref(db, table, id) {
  const row = db.find(table, id);
  if (!row) return null;
  return { id: row.id, code: row.code, name: row.name, type: row.type };
}

export function itemRef(db, id) {
  const row = db.find('items', id);
  return row
    ? { ...ref(db, 'items', id), barcode: row.barcode, uom: ref(db, 'uoms', row.baseUomId) }
    : null;
}

const linesWithItems = (db, lines = []) =>
  lines.map((line) => ({ ...line, item: itemRef(db, line.itemId) }));

export const withRefs = (refs) => (db, row) => ({
  ...row,
  ...Object.fromEntries(
    Object.entries(refs).map(([name, [table, key]]) => [
      name,
      ref(db, table, row[key ?? `${name}Id`])
    ])
  ),
  ...(row.lines ? { lines: linesWithItems(db, row.lines) } : {})
});

export function item(db, row) {
  const quantity = onHand(db, row.id);
  return {
    ...row,
    category: ref(db, 'itemCategories', row.categoryId),
    supplier: ref(db, 'suppliers', row.supplierId),
    attributeSet: ref(db, 'attributeSets', row.attributeSetId),
    baseUom: ref(db, 'uoms', row.baseUomId),
    uom: ref(db, 'uoms', row.baseUomId),
    onHand: quantity,
    stockValue: stockValue(db, (balance) => balance.itemId === row.id),
    isLow: num(row.reorderLevel) > 0 && quantity <= num(row.reorderLevel)
  };
}

export function bom(db, row) {
  const outputQty = Math.max(num(row.outputQty, 1), 0.0001);
  const materials = requirementsFor(db, row, outputQty * 100).map((need) => ({
    ...need,
    cost: need.required * num(db.find('items', need.itemId)?.purchasePrice)
  }));
  const materialCost = round(sumBy(materials, (need) => need.cost) / (outputQty * 100));
  const routing = (row.routing ?? []).map((step) => ({
    ...step,
    workCenter: ref(db, 'workCenters', step.workCenterId)
  }));
  const labourCost = sumBy(
    row.routing ?? [],
    (step) => db.find('workCenters', step.workCenterId)?.costPerUnit
  );
  return {
    ...row,
    item: itemRef(db, row.itemId),
    lines: linesWithItems(db, row.lines),
    routing,
    materialCost,
    labourCost: round(labourCost),
    unitCost: round(materialCost + labourCost),
    salesPrice: num(db.find('items', row.itemId)?.salesPrice)
  };
}

const isUnfinished = (row) => ['DRAFT', 'RELEASED', 'IN_PROGRESS'].includes(row.status);

/** The latest request to a store for this job, unless it was stopped. */
function requestOf(db, job) {
  const request = db
    .where(
      'materialRequests',
      (row) => row.workOrderId === job.id && !['DECLINED', 'CANCELLED'].includes(row.status)
    )
    .at(-1);
  if (!request) return null;
  return {
    id: request.id,
    code: request.code,
    status: request.status,
    isOpen: isOpenRequest(request),
    store: ref(db, 'stores', request.storeId)
  };
}

export function materialRequest(db, row) {
  const lines = requestLines(db, row);
  const job = db.find('workOrders', row.workOrderId);
  const asked = sumBy(lines, (line) => line.quantity);
  const purchaseOrders = db.where('purchaseOrders', (order) => order.materialRequestId === row.id);
  return {
    ...row,
    store: ref(db, 'stores', row.storeId),
    workOrder: job
      ? { ...ref(db, 'workOrders', job.id), status: job.status, item: itemRef(db, job.itemId) }
      : null,
    lines: linesWithItems(db, lines),
    itemNames: lines.map((line) => db.find('items', line.itemId)?.name).join(', '),
    progress: asked ? Math.round((sumBy(lines, (line) => line.issuedQty) / asked) * 100) : 0,
    isOpen: isOpenRequest(row),
    canIssue: lines.some((line) => line.canIssue > 0),
    toBuy: isOpenRequest(row) ? toBuy(db, row).length : 0,
    isLate: isOpenRequest(row) && row.neededBy < dayOf(db.now()),
    purchaseOrders: purchaseOrders.map((order) => ({
      ...ref(db, 'purchaseOrders', order.id),
      status: order.status,
      expectedDate: order.expectedDate,
      supplier: ref(db, 'suppliers', order.supplierId),
      due: purchaseDue(order)
    })),
    issues: db
      .where('mins', (note) => note.materialRequestId === row.id)
      .map(({ id, code, docDate, lines: given }) => ({ id, code, docDate, count: given.length }))
  };
}

export function workOrder(db, row) {
  const order = db.find('salesOrders', row.salesOrderId);
  return {
    ...row,
    item: itemRef(db, row.itemId),
    bom: ref(db, 'boms', row.bomId),
    location: ref(db, 'locations', row.locationId),
    salesOrder: order
      ? { id: order.id, code: order.code, customer: ref(db, 'customers', order.customerId) }
      : null,
    stages: row.stages.map((stage, index) => ({
      ...stage,
      waiting: row.status === 'IN_PROGRESS' ? stageAvailable(row, index) : 0
    })),
    consumption: row.consumption.map((use) => ({
      ...use,
      item: itemRef(db, use.itemId),
      batch: ref(db, 'batches', use.batchId)
    })),
    request: requestOf(db, row),
    progress: workOrderProgress(row),
    isLate: isUnfinished(row) && Boolean(row.dueDate) && row.dueDate < dayOf(db.now())
  };
}

export function salesOrder(db, row) {
  const tracking = trackSalesOrder(db, row);
  const inactive = ['DRAFT', 'CANCELLED'].includes(row.status);
  return {
    ...withRefs({
      customer: ['customers'],
      location: ['locations'],
      shipTo: ['locations']
    })(db, row),
    total: salesTotal(row),
    progress: inactive ? 0 : tracking.progress,
    currentStep: inactive ? null : tracking.currentStep,
    isLate: tracking.isLate,
    daysLeft: tracking.daysLeft
  };
}

export function purchaseOrder(db, row) {
  return {
    ...withRefs({
      supplier: ['suppliers'],
      location: ['locations'],
      materialRequest: ['materialRequests']
    })(db, row),
    total: orderTotal(row),
    receivedValue: receivedValue(row),
    due: purchaseDue(row)
  };
}

export function invoice(db, row) {
  return {
    ...row,
    customer: ref(db, 'customers', row.customerId),
    salesOrder: ref(db, 'salesOrders', row.salesOrderId),
    delivery: ref(db, 'deliveries', row.deliveryId),
    lines: linesWithItems(db, db.find('deliveries', row.deliveryId)?.lines),
    due: invoiceDue(row),
    status: invoiceStatus(db, row)
  };
}

function invoiceStatus(db, row) {
  if (invoiceDue(row) <= 0) return 'PAID';
  if (row.dueDate < dayOf(db.now())) return 'OVERDUE';
  return row.paidAmount > 0 ? 'PARTIALLY_PAID' : 'UNPAID';
}

export function delivery(db, row) {
  return withRefs({ customer: ['customers'], salesOrder: ['salesOrders'] })(db, row);
}

export function payment(db, row) {
  const incoming = row.direction === 'IN';
  return {
    ...row,
    party: ref(db, incoming ? 'customers' : 'suppliers', row.partyId),
    document: incoming
      ? ref(db, 'invoices', row.invoiceId)
      : ref(db, 'purchaseOrders', row.purchaseOrderId)
  };
}

export function balance(db, row) {
  const batch = db.find('batches', row.batchId);
  const store = db.find('stores', row.storeId);
  return {
    ...row,
    item: itemRef(db, row.itemId),
    itemType: db.find('items', row.itemId)?.type,
    store: ref(db, 'stores', row.storeId),
    locationId: store?.locationId ?? null,
    batch: ref(db, 'batches', row.batchId),
    unitCost: num(batch?.unitCost),
    value: round(row.quantity * num(batch?.unitCost))
  };
}

export function movement(db, row) {
  return {
    ...row,
    postedAt: row.at,
    itemType: db.find('items', row.itemId)?.type,
    locationId: db.find('stores', row.storeId)?.locationId ?? null,
    item: itemRef(db, row.itemId),
    store: ref(db, 'stores', row.storeId),
    batch: ref(db, 'batches', row.batchId)
  };
}

export function batch(db, row) {
  const remaining = sumBy(
    db.where('balances', (entry) => entry.batchId === row.id),
    (entry) => entry.quantity
  );
  return {
    ...row,
    item: itemRef(db, row.itemId),
    itemType: db.find('items', row.itemId)?.type,
    supplier: ref(db, 'suppliers', row.supplierId),
    remaining: round(remaining, 3),
    inStock: remaining > 0
  };
}

export function user(db, row) {
  const role = ref(db, 'roles', row.roleId);
  return { ...row, roles: role ? [role] : [] };
}

export function attributeSet(db, row) {
  return {
    ...row,
    attributes: (row.attributes ?? []).map((entry) => ({
      ...entry,
      attribute: ref(db, 'attributes', entry.attributeId)
    }))
  };
}
