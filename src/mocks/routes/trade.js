import {
  buildPurchaseLine,
  createPurchaseOrder,
  payPurchaseOrder,
  receivePurchaseOrder,
  setPurchaseStatus
} from '../domain/purchasing.js';
import {
  buildSalesLine,
  createSalesOrder,
  deliverSalesOrder,
  payInvoice,
  planProduction,
  setSalesStatus
} from '../domain/sales.js';
import { trackSalesOrder } from '../domain/tracking.js';
import { conflict } from '../lib/http-error.js';
import { crud, detailOf, listOf, removeFrom } from './crud.js';
import {
  delivery,
  invoice,
  itemRef,
  payment,
  purchaseOrder,
  salesOrder,
  workOrder
} from './hydrate.js';

function draftOf(db, table, id) {
  const order = db.get(table, id, 'Order');
  if (order.status !== 'DRAFT') throw conflict('A confirmed order cannot be changed');
  return order;
}

/** Draft editing, lines and status changes behave the same for sales and purchase orders. */
function orderRoutes({ root, table, hydrate, create, buildLine, setStatus, label }) {
  const options = { hydrate, newestFirst: true, label, allow: (row) => row.status === 'DRAFT' };
  return [
    ['GET', root, listOf(table, options)],
    ['GET', `${root}/:id`, detailOf(table, options)],
    ['POST', root, ({ db, body }) => hydrate(db, create(db, body))],
    [
      'PATCH',
      `${root}/:id`,
      ({ db, params, body }) => {
        if (body.status) return hydrate(db, setStatus(db, params.id, body.status));
        const order = draftOf(db, table, params.id);
        const { lines, status: _status, ...changes } = body;
        if (lines) {
          changes.lines = lines.map((line) => ({
            ...buildLine(db, line),
            ...(line.id ? { id: line.id } : {})
          }));
        }
        return hydrate(db, db.update(table, order.id, changes));
      }
    ],
    ['DELETE', `${root}/:id`, removeFrom(table, options)],
    [
      'POST',
      `${root}/:id/lines`,
      ({ db, params, body }) => {
        const order = draftOf(db, table, params.id);
        return hydrate(
          db,
          db.update(table, order.id, { lines: [...order.lines, buildLine(db, body)] })
        );
      }
    ],
    [
      'DELETE',
      `${root}/:id/lines/:lineId`,
      ({ db, params }) => {
        const order = draftOf(db, table, params.id);
        return hydrate(
          db,
          db.update(table, order.id, {
            lines: order.lines.filter((row) => row.id !== params.lineId)
          })
        );
      }
    ]
  ];
}

function tracking({ db, params }) {
  const order = db.get('salesOrders', params.id, 'Sales order');
  const track = trackSalesOrder(db, order);
  const belongs = (row) => row.salesOrderId === order.id;
  return {
    ...track,
    lines: track.lines.map((line) => ({ ...line, item: itemRef(db, line.itemId) })),
    workOrders: track.workOrderIds.map((id) => workOrder(db, db.get('workOrders', id))),
    deliveries: db.where('deliveries', belongs).map((row) => delivery(db, row)),
    invoices: db.where('invoices', belongs).map((row) => invoice(db, row))
  };
}

const terms = { numeric: ['creditDays'] };

export const tradeRoutes = [
  ...crud('/customers', 'customers', {
    ...terms,
    label: 'Customer',
    codePrefix: 'CUS',
    usedBy: [['salesOrders', (row, id) => row.customerId === id]]
  }),
  ...crud('/suppliers', 'suppliers', {
    ...terms,
    label: 'Supplier',
    codePrefix: 'SUP',
    usedBy: [
      ['purchaseOrders', (row, id) => row.supplierId === id],
      ['items', (row, id) => row.supplierId === id]
    ]
  }),

  ['GET', '/sales-orders/:id/tracking', tracking],
  [
    'POST',
    '/sales-orders/:id/plan',
    ({ db, params }) => planProduction(db, params.id).map((row) => workOrder(db, row))
  ],
  [
    'POST',
    '/sales-orders/:id/deliveries',
    ({ db, params, body }) => salesOrder(db, deliverSalesOrder(db, params.id, body))
  ],
  ...orderRoutes({
    root: '/sales-orders',
    table: 'salesOrders',
    label: 'Sales order',
    hydrate: salesOrder,
    create: createSalesOrder,
    buildLine: buildSalesLine,
    setStatus: setSalesStatus
  }),

  [
    'POST',
    '/purchase-orders/:id/receive',
    ({ db, params, body }) => purchaseOrder(db, receivePurchaseOrder(db, params.id, body))
  ],
  [
    'POST',
    '/purchase-orders/:id/payments',
    ({ db, params, body }) => purchaseOrder(db, payPurchaseOrder(db, params.id, body))
  ],
  ...orderRoutes({
    root: '/purchase-orders',
    table: 'purchaseOrders',
    label: 'Purchase order',
    hydrate: purchaseOrder,
    create: createPurchaseOrder,
    buildLine: buildPurchaseLine,
    setStatus: setPurchaseStatus
  }),

  ['GET', '/deliveries', listOf('deliveries', { hydrate: delivery, newestFirst: true })],
  ['GET', '/invoices', listOf('invoices', { hydrate: invoice, newestFirst: true })],
  ['GET', '/invoices/:id', detailOf('invoices', { hydrate: invoice, label: 'Invoice' })],
  [
    'POST',
    '/invoices/:id/payments',
    ({ db, params, body }) => invoice(db, payInvoice(db, params.id, body))
  ],
  ['GET', '/payments', listOf('payments', { hydrate: payment, newestFirst: true })]
];
