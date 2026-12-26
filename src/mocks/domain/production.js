import { conflict, invalid } from '../lib/http-error.js';
import { dayOf } from '../lib/dates.js';
import { num, percent, round, sumBy } from '../lib/numbers.js';
import { logActivity } from './activity.js';
import { notify } from './notify.js';
import { costOf, issueStock, onHand, putBackStock, receiveStock, storeOfType } from './stock.js';

const MATERIAL_STORES = ['RAW', 'PACKAGING'];
const OPEN = ['DRAFT', 'RELEASED', 'IN_PROGRESS'];

const refOf = (order) => ({ type: 'WORK_ORDER', id: order.id, code: order.code });

export const isOpenWorkOrder = (order) => OPEN.includes(order.status);

export function activeBom(db, itemId) {
  return db.where('boms', (row) => row.itemId === itemId && row.isActive !== false).at(-1) ?? null;
}

/** Zips and labels are used whole. Fabric and thread can be used in part. */
const isCounted = (db, itemId) =>
  Boolean(db.find('uoms', db.find('items', itemId)?.baseUomId)?.isWhole);

/** Materials needed to make `quantity`, wastage included. */
export function requirementsFor(db, bom, quantity) {
  const runs = num(quantity) / Math.max(num(bom.outputQty, 1), 0.0001);
  const totals = new Map();
  for (const line of bom.lines ?? []) {
    const amount = num(line.quantity) * runs * (1 + num(line.scrapPercent) / 100);
    totals.set(line.itemId, (totals.get(line.itemId) ?? 0) + amount);
  }
  return [...totals].map(([itemId, required]) => ({
    itemId,
    required: isCounted(db, itemId) ? Math.ceil(round(required, 3)) : round(required, 3)
  }));
}

/** Stages come from the recipe, so each product can follow its own route. */
export function stagesFor(db, bom) {
  let route = (bom.routing ?? []).map((step) => step.workCenterId);
  if (!route.length) {
    route = db.where('workCenters', (row) => row.isActive !== false).map((row) => row.id);
  }
  return route
    .map((id) => db.find('workCenters', id))
    .filter(Boolean)
    .map((center, index) => ({
      id: `stage-${index + 1}`,
      workCenterId: center.id,
      name: center.name,
      type: center.type,
      costPerUnit: num(center.costPerUnit),
      goodQty: 0,
      rejectedQty: 0,
      startedAt: null,
      completedAt: null
    }));
}

export function stageAvailable(order, index) {
  const stage = order.stages[index];
  const incoming = index === 0 ? num(order.quantity) : order.stages[index - 1].goodQty;
  return Math.max(0, incoming - stage.goodQty - stage.rejectedQty);
}

export function workOrderProgress(order) {
  if (order.status === 'COMPLETED') return 100;
  const stages = order.stages ?? [];
  if (!stages.length) return 0;
  const lost = sumBy(stages, (row) => row.rejectedQty);
  const target = Math.max(1, num(order.quantity) - lost);
  return Math.min(
    99,
    Math.round(
      percent(
        sumBy(stages, (row) => row.goodQty / target),
        stages.length
      )
    )
  );
}

export function createWorkOrder(db, input) {
  const item = db.get('items', input.itemId, 'Item');
  const bom = input.bomId ? db.get('boms', input.bomId, 'Recipe') : activeBom(db, item.id);
  if (!bom) throw conflict(`${item.name} has no recipe yet. Add one first.`);
  if (bom.itemId !== item.id) throw invalid('That recipe belongs to a different product');
  const quantity = num(input.quantity);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');

  const factory = db.where('locations', (row) => row.type === 'FACTORY')[0];
  const order = db.insert('workOrders', {
    code: db.nextCode('WO'),
    status: 'DRAFT',
    itemId: item.id,
    bomId: bom.id,
    locationId: input.locationId ?? factory?.id,
    salesOrderId: input.salesOrderId ?? null,
    salesOrderLineId: input.salesOrderLineId ?? null,
    quantity,
    completedQty: 0,
    dueDate: input.dueDate ?? '',
    notes: input.notes ?? '',
    stages: stagesFor(db, bom),
    consumption: [],
    materialCost: 0
  });
  logActivity(db, {
    action: 'CREATED',
    entity: 'workOrders',
    entityId: order.id,
    code: order.code,
    message: `Work order for ${quantity} ${item.name}`
  });
  return order;
}

export function updateWorkOrder(db, id, input) {
  const order = db.get('workOrders', id, 'Work order');
  const materialsUsed =
    !['DRAFT', 'RELEASED'].includes(order.status) || order.consumption.length > 0;
  const changes = { dueDate: input.dueDate ?? order.dueDate, notes: input.notes ?? order.notes };
  if (materialsUsed) {
    if (input.quantity !== undefined && num(input.quantity) !== order.quantity) {
      throw conflict('Quantity cannot change once materials are issued');
    }
    return db.update('workOrders', id, changes);
  }
  const itemId = input.itemId ?? order.itemId;
  const bom = db.get('boms', input.bomId ?? order.bomId, 'Recipe');
  if (bom.itemId !== itemId) throw invalid('That recipe belongs to a different product');
  const quantity = num(input.quantity, order.quantity);
  if (quantity <= 0) throw invalid('Quantity must be more than zero');
  return db.update('workOrders', id, {
    ...changes,
    itemId,
    bomId: bom.id,
    quantity,
    locationId: input.locationId ?? order.locationId,
    stages: stagesFor(db, bom)
  });
}

export function materialCheck(db, bomId, quantity) {
  const bom = db.get('boms', bomId, 'Recipe');
  return requirementsFor(db, bom, quantity).map(({ itemId, required }) => {
    const available = onHand(db, itemId, { storeTypes: MATERIAL_STORES });
    return { itemId, required, available, shortage: round(Math.max(0, required - available), 3) };
  });
}

export function releaseWorkOrder(db, id) {
  const order = db.get('workOrders', id, 'Work order');
  if (order.status !== 'DRAFT') throw conflict('Only a draft can be released');
  db.update('workOrders', id, { status: 'RELEASED', releasedAt: db.timestamp() });
  logActivity(db, {
    action: 'RELEASED',
    entity: 'workOrders',
    entityId: id,
    code: order.code,
    message: 'Released to the factory floor'
  });
  return order;
}

/** What a job still needs, after what the store has already issued to it. */
export function outstandingFor(db, order) {
  return requirementsFor(db, db.get('boms', order.bomId, 'Recipe'), order.quantity)
    .map(({ itemId, required }) => ({
      itemId,
      required: round(Math.max(0, required - issuedTo(order, itemId)), 3)
    }))
    .filter((row) => row.required > 0);
}

export const issuedTo = (order, itemId) =>
  round(
    sumBy(
      order.consumption.filter((use) => use.itemId === itemId),
      (use) => use.quantity
    ),
    4
  );

/** Books issued batches to the job, so its cost and tracing are right. */
export function addMaterials(db, order, used) {
  const consumption = [...order.consumption, ...used];
  return db.update('workOrders', order.id, { consumption, materialCost: costOf(consumption) });
}

/** Materials a job is still waiting for that the stores do not have. */
export function shortagesFor(db, order) {
  return outstandingFor(db, order)
    .map((row) => ({
      ...row,
      shortage: round(
        Math.max(0, row.required - onHand(db, row.itemId, { storeTypes: MATERIAL_STORES })),
        3
      )
    }))
    .filter((row) => row.shortage > 0);
}

/** Issues what is still outstanding and opens the first stage. */
export function startWorkOrder(db, id) {
  const order = db.get('workOrders', id, 'Work order');
  if (order.status !== 'RELEASED') throw conflict('Release the work order before starting it');

  const requests = db.where('materialRequests', (row) => row.workOrderId === id);
  const open = requests.find((row) => ['REQUESTED', 'PARTLY_ISSUED'].includes(row.status));
  if (open) throw conflict(`The store has not issued everything on ${open.code} yet`);
  const short = shortagesFor(db, order);
  if (short.length) {
    const names = short.map((row) => db.find('items', row.itemId)?.name).join(', ');
    throw conflict(`Materials are short: ${names}. Create a purchase order first.`);
  }

  const used = outstandingFor(db, order).flatMap(({ itemId, required }) =>
    issueAcrossStores(db, itemId, required, refOf(order))
  );
  addMaterials(db, order, used);
  for (const row of requests.filter((request) => request.status === 'ISSUED')) {
    db.update('materialRequests', row.id, { status: 'RECEIVED', receivedAt: db.timestamp() });
  }
  order.stages[0].startedAt = db.timestamp();
  db.update('workOrders', id, {
    status: 'IN_PROGRESS',
    startedAt: db.timestamp()
  });
  logActivity(db, {
    action: 'STARTED',
    entity: 'workOrders',
    entityId: id,
    code: order.code,
    message: 'Materials issued, production started'
  });
  return order;
}

function issueAcrossStores(db, itemId, quantity, ref) {
  const used = [];
  let remaining = quantity;
  for (const store of db.where('stores', (row) => MATERIAL_STORES.includes(row.type))) {
    const amount = Math.min(remaining, onHand(db, itemId, { storeId: store.id }));
    if (amount <= 0) continue;
    used.push(
      ...issueStock(db, {
        itemId,
        storeId: store.id,
        quantity: amount,
        movementType: 'PRODUCTION_ISSUE',
        ref
      })
    );
    remaining = round(remaining - amount, 4);
    if (remaining <= 0) break;
  }
  return used;
}

export function unitCostOf(order) {
  const labour = sumBy(order.stages, (row) => row.costPerUnit);
  return round(num(order.materialCost) / Math.max(1, num(order.quantity)) + labour, 2);
}

/** Records a stage's output. Good pieces from the last stage become finished stock. */
export function recordOutput(db, id, input) {
  const order = db.get('workOrders', id, 'Work order');
  if (order.status !== 'IN_PROGRESS')
    throw conflict('Start the work order before recording output');
  const index = order.stages.findIndex((row) => row.id === input.stageId);
  if (index < 0) throw invalid('Choose a stage');

  const good = num(input.goodQty);
  const rejected = num(input.rejectedQty);
  if (good < 0 || rejected < 0 || good + rejected <= 0) {
    throw invalid('Enter how many pieces were finished or rejected');
  }
  const available = stageAvailable(order, index);
  const stage = order.stages[index];
  if (good + rejected > available) {
    throw conflict(`Only ${available} pieces are waiting at ${stage.name}`);
  }

  const at = db.timestamp();
  stage.goodQty += good;
  stage.rejectedQty += rejected;
  stage.startedAt ??= at;

  db.insert('productionLogs', {
    at,
    day: dayOf(at),
    workOrderId: order.id,
    itemId: order.itemId,
    workCenterId: stage.workCenterId,
    stageId: stage.id,
    goodQty: good,
    rejectedQty: rejected,
    rejectReason: rejected ? input.rejectReason || 'Not specified' : '',
    operator: input.operator || db.actor()
  });

  if (index === order.stages.length - 1 && good > 0) {
    receiveStock(db, {
      itemId: order.itemId,
      storeId: storeOfType(db, 'FINISHED_GOODS', order.locationId).id,
      quantity: good,
      unitCost: unitCostOf(order),
      movementType: 'PRODUCTION_RECEIPT',
      ref: refOf(order)
    });
    order.completedQty += good;
  }
  closeFinishedStages(db, order);
  return db.update('workOrders', id, {});
}

function closeFinishedStages(db, order) {
  let previousDone = true;
  order.stages.forEach((stage, index) => {
    const done = previousDone && stageAvailable(order, index) === 0;
    if (done) stage.completedAt ??= db.timestamp();
    previousDone = done;
  });
  if (!previousDone) return;
  order.status = 'COMPLETED';
  order.completedAt = db.timestamp();
  logActivity(db, {
    action: 'COMPLETED',
    entity: 'workOrders',
    entityId: order.id,
    code: order.code,
    message: `${order.completedQty} pieces moved to finished stock`
  });
  announceFinished(db, order);
}

/** Tells the seller once every job of the order is finished. */
function announceFinished(db, job) {
  const order = db.find('salesOrders', job.salesOrderId);
  if (!order) return;
  const jobs = db.where('workOrders', (row) => row.salesOrderId === order.id);
  if (jobs.some(isOpenWorkOrder)) return;
  notify(db, {
    to: order.createdById ? [order.createdById] : { role: 'role-sales' },
    kind: 'DELIVER_ORDER',
    entity: 'salesOrders',
    entityId: order.id,
    title: `${order.code} is packed and ready`,
    message: 'Production is finished. Send the goods to the customer.'
  });
}

/** Pushes everything still in progress through the remaining stages. */
export function completeWorkOrder(db, id) {
  const order = db.get('workOrders', id, 'Work order');
  if (order.status !== 'IN_PROGRESS') throw conflict('Only work in progress can be completed');
  order.stages.forEach((stage, index) => {
    const goodQty = stageAvailable(order, index);
    if (goodQty > 0) recordOutput(db, id, { stageId: stage.id, goodQty });
  });
  return order;
}

export function cancelWorkOrder(db, id) {
  const order = db.get('workOrders', id, 'Work order');
  if (!['DRAFT', 'RELEASED'].includes(order.status)) {
    throw conflict('Production has started, so this order can no longer be cancelled');
  }
  if (order.consumption.length) {
    putBackStock(db, {
      used: order.consumption,
      storeId: storeOfType(db, 'RAW', order.locationId).id,
      ref: refOf(order)
    });
  }
  for (const request of db.where('materialRequests', (row) => row.workOrderId === id)) {
    if (['REQUESTED', 'PARTLY_ISSUED', 'ISSUED'].includes(request.status)) {
      db.update('materialRequests', request.id, { status: 'CANCELLED' });
    }
  }
  return db.update('workOrders', id, { status: 'CANCELLED', consumption: [], materialCost: 0 });
}
