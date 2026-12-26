import { logActivity } from '../domain/activity.js';
import { issueStock, receiveStock } from '../domain/stock.js';
import { traceBatch } from '../domain/trace.js';
import {
  WAREHOUSE_DOCS,
  addDocumentLine,
  createDocument,
  removeDocument,
  removeDocumentLine,
  setDocumentStatus,
  updateDocument
} from '../domain/warehouse.js';
import { conflict, invalid } from '../lib/http-error.js';
import { num } from '../lib/numbers.js';
import { detailOf, listOf } from './crud.js';
import { balance, batch, itemRef, movement, ref, withRefs } from './hydrate.js';

function recordOpening({ db, body }) {
  return (body.lines ?? []).map((line) => {
    const moved = db.where(
      'ledger',
      (row) => row.itemId === line.itemId && row.storeId === body.storeId
    );
    if (moved.length) {
      throw conflict('This item already has movements in that store. Use an adjustment instead.');
    }
    return receiveStock(db, { ...line, storeId: body.storeId, movementType: 'OPENING' });
  });
}

function adjustStock({ db, body }) {
  const code = db.nextCode('ADJ');
  const reference = { type: 'ADJUSTMENT', id: code, code };
  for (const line of body.lines ?? []) {
    const quantity = num(line.quantity);
    if (!quantity) throw invalid('Quantity cannot be zero');
    const move = {
      itemId: line.itemId,
      storeId: body.storeId,
      quantity: Math.abs(quantity),
      ref: reference
    };
    if (quantity > 0) {
      receiveStock(db, {
        ...move,
        unitCost: line.unitCost,
        batchCode: line.batchCode,
        movementType: 'ADJUSTMENT_IN'
      });
    } else {
      issueStock(db, { ...move, movementType: 'ADJUSTMENT_OUT' });
    }
    logActivity(db, {
      action: 'ADJUSTED',
      entity: 'items',
      entityId: line.itemId,
      code,
      message: `Stock adjusted by ${quantity}: ${body.reason}`
    });
  }
  return { code };
}

function batchTrace({ db, params }) {
  const trace = traceBatch(db, params.id);
  return {
    ...trace,
    batch: batch(db, trace.batch),
    madeFrom: trace.madeFrom.map((use) => {
      const source = db.find('batches', use.batchId);
      return {
        ...use,
        item: itemRef(db, use.itemId),
        batch: ref(db, 'batches', use.batchId),
        supplier: ref(db, 'suppliers', source?.supplierId)
      };
    }),
    producedBy: ref(db, 'workOrders', trace.producedByWorkOrderId),
    usedIn: trace.usedIn.map((use) => ({
      ...use,
      workOrder: ref(db, 'workOrders', use.workOrderId),
      item: itemRef(db, db.find('workOrders', use.workOrderId)?.itemId)
    })),
    deliveredTo: trace.deliveredTo.map((use) => ({
      ...use,
      customer: ref(db, 'customers', use.customerId),
      salesOrder: ref(db, 'salesOrders', use.salesOrderId)
    })),
    balances: trace.balances.map((row) => balance(db, row))
  };
}

const documentRefs = withRefs({
  store: ['stores'],
  fromStore: ['stores'],
  toStore: ['stores'],
  supplier: ['suppliers'],
  purchaseOrder: ['purchaseOrders']
});

const documentRoutes = Object.keys(WAREHOUSE_DOCS).flatMap((table) => {
  const root = `/warehouse/${table}`;
  const options = { hydrate: documentRefs, newestFirst: true, label: 'Document' };
  return [
    ['GET', root, listOf(table, options)],
    ['GET', `${root}/:id`, detailOf(table, options)],
    ['POST', root, ({ db, body }) => documentRefs(db, createDocument(db, table, body))],
    [
      'PATCH',
      `${root}/:id`,
      ({ db, params, body }) =>
        documentRefs(
          db,
          body.status
            ? setDocumentStatus(db, table, params.id, body.status)
            : updateDocument(db, table, params.id, body)
        )
    ],
    ['DELETE', `${root}/:id`, ({ db, params }) => removeDocument(db, table, params.id)],
    [
      'POST',
      `${root}/:id/lines`,
      ({ db, params, body }) => documentRefs(db, addDocumentLine(db, table, params.id, body))
    ],
    [
      'DELETE',
      `${root}/:id/lines/:lineId`,
      ({ db, params }) => documentRefs(db, removeDocumentLine(db, table, params.id, params.lineId))
    ]
  ];
});

export const inventoryRoutes = [
  ['GET', '/inventory/on-hand', listOf('balances', { hydrate: balance })],
  ['GET', '/inventory/ledger', listOf('ledger', { hydrate: movement, newestFirst: true })],
  ['POST', '/inventory/opening', recordOpening],
  ['POST', '/inventory/adjustments', adjustStock],
  ['GET', '/inventory/batches', listOf('batches', { hydrate: batch, newestFirst: true })],
  ['GET', '/inventory/batches/:id/trace', batchTrace],
  ...documentRoutes
];
