import { dayOf, daysBetween } from '../lib/dates.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { materialCheck, stageAvailable, workOrderProgress } from './production.js';
import { isLate, isOpenSale, lineOpen } from './sales.js';
import { onHand } from './stock.js';

const activeWorkOrders = (db, orderId) =>
  db.where('workOrders', (row) => row.salesOrderId === orderId && row.status !== 'CANCELLED');

const share = (done, total) => (total > 0 ? Math.min(1, done / total) : 0);

function stageShare(workOrders, type) {
  const rows = workOrders.flatMap((order) =>
    order.stages
      .filter((stage) => stage.type === type)
      .map((stage) => ({ done: stage.goodQty + stage.rejectedQty, total: order.quantity }))
  );
  return rows.length
    ? share(
        sumBy(rows, (row) => row.done),
        sumBy(rows, (row) => row.total)
      )
    : null;
}

/** Pieces of a line that could leave today. */
function readyQty(db, line, workOrders) {
  const inStore = onHand(db, line.itemId, { storeTypes: ['FINISHED_GOODS'] });
  const own = workOrders.filter((row) => row.salesOrderLineId === line.id);
  const madeFor = own.length
    ? num(line.quantity) - sumBy(own, (row) => row.quantity - row.completedQty) - line.deliveredQty
    : lineOpen(line);
  return Math.max(0, Math.min(lineOpen(line), inStore, madeFor));
}

function blockers(db, order, workOrders) {
  if (!isOpenSale(order)) return [];
  const found = [];
  for (const workOrder of workOrders) {
    if (['DRAFT', 'RELEASED'].includes(workOrder.status)) {
      const short = materialCheck(db, workOrder.bomId, workOrder.quantity).filter(
        (row) => row.shortage > 0
      );
      found.push(
        short.length
          ? {
              kind: 'MATERIAL',
              message: `${workOrder.code} is waiting for ${short
                .map((row) => db.find('items', row.itemId)?.name)
                .join(', ')}`,
              workOrderId: workOrder.id
            }
          : {
              kind: 'NOT_STARTED',
              message: `${workOrder.code} has its materials but has not started`,
              workOrderId: workOrder.id
            }
      );
    }
  }
  if (isLate(db, order)) {
    found.unshift({
      kind: 'LATE',
      message: `${daysBetween(order.dueDate, db.now())} days past the promised date`
    });
  }
  return found;
}

function milestonesFor(order, workOrders, delivered) {
  const started = workOrders.filter((row) => ['IN_PROGRESS', 'COMPLETED'].includes(row.status));
  const confirmed = !['DRAFT', 'CANCELLED'].includes(order.status);
  const fromStock = confirmed && workOrders.length === 0;
  const done = fromStock ? 1 : null;
  const made = share(
    sumBy(workOrders, (row) => row.quantity * (workOrderProgress(row) / 100)),
    sumBy(workOrders, (row) => row.quantity)
  );
  const quality = stageShare(workOrders, 'QC');
  const packed = stageShare(workOrders, 'PACKING');

  return [
    { key: 'CONFIRMED', label: 'Confirmed', value: confirmed ? 1 : 0 },
    {
      key: 'MATERIALS',
      label: 'Materials ready',
      value: done ?? share(started.length, workOrders.length)
    },
    { key: 'PRODUCTION', label: 'In production', value: done ?? made },
    ...(quality === null ? [] : [{ key: 'QUALITY', label: 'Quality check', value: quality }]),
    ...(packed === null ? [] : [{ key: 'PACKED', label: 'Packed', value: packed }]),
    { key: 'DELIVERED', label: 'Delivered', value: delivered }
  ].map(({ value, ...step }) => {
    const percent = Math.round((delivered >= 1 ? 1 : value) * 100);
    const state = percent >= 100 ? 'DONE' : percent > 0 ? 'ACTIVE' : 'WAITING';
    return { ...step, percent, state };
  });
}

/** Everything the order timeline needs, worked out from live documents. */
export function trackSalesOrder(db, order) {
  const workOrders = activeWorkOrders(db, order.id);
  const ordered = sumBy(order.lines, (row) => row.quantity);
  const delivered = share(
    sumBy(order.lines, (row) => row.deliveredQty),
    ordered
  );
  const milestones = milestonesFor(order, workOrders, delivered);
  const lines = order.lines.map((line) => ({
    lineId: line.id,
    itemId: line.itemId,
    variant: line.variant,
    quantity: line.quantity,
    deliveredQty: line.deliveredQty,
    readyQty: isOpenSale(order) ? readyQty(db, line, workOrders) : 0
  }));
  const active = milestones.find((row) => row.state !== 'DONE');

  return {
    progress: Math.round(sumBy(milestones, (row) => row.percent) / milestones.length),
    currentStep: active?.label ?? 'Delivered',
    milestones,
    lines,
    isLate: isLate(db, order),
    daysLeft: order.dueDate ? daysBetween(db.now(), order.dueDate) : null,
    canDeliver: isOpenSale(order) && lines.some((row) => row.readyQty > 0),
    blockers: blockers(db, order, workOrders),
    workOrderIds: workOrders.map((row) => row.id)
  };
}

/** Work in progress grouped by station, for the production board. */
export function productionBoard(db) {
  const orders = db.where('workOrders', (row) => row.status === 'IN_PROGRESS');
  const today = dayOf(db.now());
  const logs = db.where('productionLogs', (row) => row.day === today);

  return db
    .where('workCenters', (row) => row.isActive !== false)
    .map((center) => {
      const jobs = orders.flatMap((order) =>
        order.stages
          .map((stage, index) => ({ stage, waiting: stageAvailable(order, index) }))
          .filter(({ stage, waiting }) => stage.workCenterId === center.id && waiting > 0)
          .map(({ stage, waiting }) => ({
            workOrderId: order.id,
            stageId: stage.id,
            waiting,
            doneQty: stage.goodQty,
            rejectedQty: stage.rejectedQty
          }))
      );
      const waiting = sumBy(jobs, (row) => row.waiting);
      const capacity = num(center.capacityPerDay);
      return {
        workCenterId: center.id,
        code: center.code,
        name: center.name,
        capacityPerDay: capacity,
        waiting,
        loadDays: capacity ? round(waiting / capacity, 1) : 0,
        todayQty: sumBy(
          logs.filter((row) => row.workCenterId === center.id),
          (row) => row.goodQty
        ),
        jobs
      };
    });
}
