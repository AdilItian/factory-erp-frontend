import { checkBuild, draftPurchases, materialPlan } from '../domain/planning.js';
import {
  cancelWorkOrder,
  completeWorkOrder,
  createWorkOrder,
  recordOutput,
  releaseWorkOrder,
  startWorkOrder,
  updateWorkOrder
} from '../domain/production.js';
import { orderSchedule } from '../domain/schedule.js';
import { productionBoard } from '../domain/tracking.js';
import { dayOf } from '../lib/dates.js';
import { conflict, invalid } from '../lib/http-error.js';
import { num } from '../lib/numbers.js';
import { crud, detailOf, listOf, removeFrom } from './crud.js';
import { bom, itemRef, purchaseOrder, ref, salesOrder, withRefs, workOrder } from './hydrate.js';

function orderScheduleView({ db }) {
  const { today, orders } = orderSchedule(db);
  return {
    today,
    orders: orders.map(({ orderId, materials, ...row }) => ({
      ...row,
      order: salesOrder(db, db.find('salesOrders', orderId)),
      materials: materials.map((use) => ({
        ...use,
        item: itemRef(db, use.itemId),
        workOrder: ref(db, 'workOrders', use.workOrderId),
        purchaseOrder: ref(db, 'purchaseOrders', use.purchaseOrderId)
      }))
    }))
  };
}

const usesCenter = (row, id) => (row.routing ?? []).some((step) => step.workCenterId === id);

const recipeLine = (db, line) => {
  if (num(line.quantity) <= 0) throw invalid('Quantity must be more than zero');
  return {
    id: line.id ?? db.nextId('bomLine'),
    itemId: db.get('items', line.itemId, 'Material').id,
    quantity: num(line.quantity),
    scrapPercent: num(line.scrapPercent),
    workCenterId: line.workCenterId ?? ''
  };
};

const prepareRecipe = (db, values) => ({
  ...values,
  ...(values.lines ? { lines: values.lines.map((line) => recipeLine(db, line)) } : {}),
  ...(values.routing
    ? { routing: values.routing.map((step) => ({ workCenterId: step.workCenterId })) }
    : {})
});

function recipeRoutes(root, table, options) {
  return [
    ...crud(root, table, { ...options, prepare: prepareRecipe, numeric: ['outputQty', 'baseQty'] }),
    [
      'POST',
      `${root}/:id/lines`,
      ({ db, params, body }) => {
        const row = db.get(table, params.id, options.label);
        return options.hydrate(
          db,
          db.update(table, row.id, { lines: [...(row.lines ?? []), recipeLine(db, body)] })
        );
      }
    ],
    [
      'DELETE',
      `${root}/:id/lines/:lineId`,
      ({ db, params }) => {
        const row = db.get(table, params.id, options.label);
        const lines = row.lines.filter((line) => line.id !== params.lineId);
        return options.hydrate(db, db.update(table, row.id, { lines }));
      }
    ]
  ];
}

const log = (db, row) => ({
  ...row,
  item: itemRef(db, row.itemId),
  workOrder: ref(db, 'workOrders', row.workOrderId),
  workCenter: ref(db, 'workCenters', row.workCenterId)
});

const orderAction =
  (action) =>
  ({ db, params }) =>
    workOrder(db, action(db, params.id));
const orderOptions = {
  hydrate: workOrder,
  newestFirst: true,
  label: 'Work order',
  allow: (row) => row.status === 'DRAFT'
};

const gatePass = withRefs({ location: ['locations'], destination: ['locations'] });
const gatePassStatus =
  (from, status) =>
  ({ db, params }) => {
    const pass = db.get('gatePasses', params.id, 'Gate pass');
    if (pass.status !== from) throw conflict('That step is not possible from the current status');
    if (!pass.lines.length) throw conflict('Add at least one line first');
    const issuedAt = status === 'ISSUED' ? db.timestamp() : pass.issuedAt;
    return gatePass(db, db.update('gatePasses', pass.id, { status, issuedAt }));
  };

function draftPass(db, id) {
  const pass = db.get('gatePasses', id, 'Gate pass');
  if (pass.status !== 'DRAFT') throw conflict('An issued gate pass cannot be changed');
  return pass;
}

export const productionRoutes = [
  ...crud('/work-centers', 'workCenters', {
    label: 'Work center',
    numeric: ['capacityPerDay', 'costPerUnit'],
    hydrate: withRefs({ location: ['locations'] }),
    usedBy: [
      ['boms', usesCenter],
      ['productionLogs', (row, id) => row.workCenterId === id]
    ]
  }),
  ...recipeRoutes('/bom-templates', 'bomTemplates', {
    label: 'Template',
    codePrefix: 'TPL',
    hydrate: withRefs({ item: ['items'] })
  }),
  ...recipeRoutes('/boms', 'boms', {
    label: 'Recipe',
    codePrefix: 'BOM',
    hydrate: bom,
    usedBy: [['workOrders', (row, id) => row.bomId === id]]
  }),

  ['GET', '/work-orders', listOf('workOrders', orderOptions)],
  ['GET', '/work-orders/:id', detailOf('workOrders', orderOptions)],
  ['POST', '/work-orders', ({ db, body }) => workOrder(db, createWorkOrder(db, body))],
  [
    'PATCH',
    '/work-orders/:id',
    ({ db, params, body }) => workOrder(db, updateWorkOrder(db, params.id, body))
  ],
  ['DELETE', '/work-orders/:id', removeFrom('workOrders', orderOptions)],
  ['POST', '/work-orders/:id/release', orderAction(releaseWorkOrder)],
  ['POST', '/work-orders/:id/start', orderAction(startWorkOrder)],
  ['POST', '/work-orders/:id/complete', orderAction(completeWorkOrder)],
  ['POST', '/work-orders/:id/cancel', orderAction(cancelWorkOrder)],
  [
    'GET',
    '/work-orders/:id/logs',
    ({ db, params }) => ({
      items: db
        .where('productionLogs', (row) => row.workOrderId === params.id)
        .reverse()
        .map((row) => log(db, row))
    })
  ],
  [
    'POST',
    '/work-orders/:id/logs',
    ({ db, params, body }) => workOrder(db, recordOutput(db, params.id, body))
  ],

  [
    'GET',
    '/production/board',
    ({ db }) =>
      productionBoard(db).map((station) => ({
        ...station,
        jobs: station.jobs.map((job) => {
          const order = db.get('workOrders', job.workOrderId);
          return {
            ...job,
            code: order.code,
            quantity: order.quantity,
            dueDate: order.dueDate,
            isLate: Boolean(order.dueDate) && order.dueDate < dayOf(db.now()),
            item: itemRef(db, order.itemId)
          };
        })
      }))
  ],

  ['GET', '/planning/order-schedule', orderScheduleView],
  [
    'GET',
    '/planning/materials',
    ({ db }) =>
      materialPlan(db).map((row) => ({
        ...row,
        item: itemRef(db, row.itemId),
        supplier: ref(db, 'suppliers', row.supplierId)
      }))
  ],
  [
    'GET',
    '/planning/build-check',
    ({ db, query }) => {
      const result = checkBuild(db, query);
      return {
        ...result,
        item: itemRef(db, result.itemId),
        bom: ref(db, 'boms', result.bomId),
        materials: result.materials.map((row) => ({ ...row, item: itemRef(db, row.itemId) }))
      };
    }
  ],
  [
    'POST',
    '/planning/purchase-drafts',
    ({ db, body }) => draftPurchases(db, body).map((row) => purchaseOrder(db, row))
  ],

  ['GET', '/gate-passes', listOf('gatePasses', { hydrate: gatePass, newestFirst: true })],
  ['GET', '/gate-passes/:id', detailOf('gatePasses', { hydrate: gatePass, label: 'Gate pass' })],
  [
    'POST',
    '/gate-passes',
    ({ db, body }) =>
      gatePass(
        db,
        db.insert('gatePasses', {
          ...body,
          code: db.nextCode(body.type === 'INWARD' ? 'GP-IN' : 'GP-OUT'),
          status: 'DRAFT',
          issuedAt: null,
          lines: (body.lines ?? []).map((line) => ({ id: db.nextId('gpLine'), ...line }))
        })
      )
  ],
  [
    'PATCH',
    '/gate-passes/:id',
    ({ db, params, body }) => {
      draftPass(db, params.id);
      const { status: _status, lines: _lines, ...changes } = body;
      return gatePass(db, db.update('gatePasses', params.id, changes));
    }
  ],
  [
    'DELETE',
    '/gate-passes/:id',
    removeFrom('gatePasses', { label: 'Gate pass', allow: (row) => row.status === 'DRAFT' })
  ],
  [
    'POST',
    '/gate-passes/:id/lines',
    ({ db, params, body }) => {
      const pass = draftPass(db, params.id);
      const line = { id: db.nextId('gpLine'), ...body, quantity: num(body.quantity) };
      return gatePass(db, db.update('gatePasses', pass.id, { lines: [...pass.lines, line] }));
    }
  ],
  [
    'DELETE',
    '/gate-passes/:id/lines/:lineId',
    ({ db, params }) => {
      const pass = draftPass(db, params.id);
      return gatePass(
        db,
        db.update('gatePasses', pass.id, {
          lines: pass.lines.filter((row) => row.id !== params.lineId)
        })
      );
    }
  ],
  ['POST', '/gate-passes/:id/issue', gatePassStatus('DRAFT', 'ISSUED')],
  ['POST', '/gate-passes/:id/close', gatePassStatus('ISSUED', 'CLOSED')]
];
