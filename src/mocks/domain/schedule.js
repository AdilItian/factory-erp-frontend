import { addDays, dayOf, daysBetween } from '../lib/dates.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { forecastProduction } from './forecast.js';
import { isOpenSale, lineOpen } from './sales.js';
import { onHand } from './stock.js';

const DELIVERED_DAYS = 30;

const first = (days) => days.filter(Boolean).sort()[0] ?? null;
const last = (days) => days.filter(Boolean).sort().at(-1) ?? null;
const day = (value) => (value ? dayOf(value) : null);
const share = (done, total) => (total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0);

function stateOf(rows) {
  if (rows.every((row) => row.done)) return 'DONE';
  return rows.some((row) => row.started) ? 'ACTIVE' : 'PLANNED';
}

/** One row per station, in route order, across all the work orders of a sales order. */
function productionSteps(jobs, forecast) {
  const byStation = new Map();
  for (const job of jobs) {
    job.stages.forEach((stage, index) => {
      const plan = forecast.get(job.id)?.stages[stage.id];
      const handled = stage.goodQty + stage.rejectedQty;
      const done = Boolean(stage.completedAt) || !plan;
      const station = byStation.get(stage.workCenterId) ?? { stage, position: 0, rows: [] };
      station.position = Math.max(station.position, index / job.stages.length);
      station.rows.push({
        done,
        started: Boolean(stage.startedAt),
        start: day(stage.startedAt) ?? plan?.start,
        end: done ? (day(stage.completedAt) ?? day(job.completedAt)) : plan.end,
        handled: done ? job.quantity : handled,
        quantity: job.quantity
      });
      byStation.set(stage.workCenterId, station);
    });
  }
  return [...byStation]
    .sort(([, a], [, b]) => a.position - b.position)
    .map(([id, { stage, rows }]) => ({
      key: id,
      label: stage.name,
      state: stateOf(rows),
      start: first(rows.map((row) => row.start)),
      end: last(rows.map((row) => row.end)),
      percent: share(
        sumBy(rows, (row) => row.handled),
        sumBy(rows, (row) => row.quantity)
      )
    }));
}

function materialStep(order, jobs, forecast, today) {
  const rows = jobs.map((job) => {
    const arrivals = forecast.get(job.id)?.materials.map((row) => row.arrivesOn) ?? [];
    return { done: Boolean(job.startedAt), end: day(job.startedAt) ?? last(arrivals) ?? today };
  });
  const ready = rows.filter((row) => row.done).length;
  return {
    key: 'MATERIALS',
    label: 'Materials',
    state: ready === rows.length ? 'DONE' : 'ACTIVE',
    start: day(order.confirmedAt) ?? order.orderDate,
    end: last(rows.map((row) => row.end)),
    percent: share(ready, rows.length)
  };
}

function deliveryStep(db, order, jobs, forecast, today) {
  const trips = db.where('deliveries', (row) => row.salesOrderId === order.id);
  const percent = share(
    sumBy(order.lines, (row) => row.deliveredQty),
    sumBy(order.lines, (row) => row.quantity)
  );
  const base = { key: 'DELIVERY', label: 'Delivery', percent };
  const start = first(trips.map((row) => row.date));
  if (!isOpenSale(order)) {
    return { ...base, state: 'DONE', start, end: last(trips.map((row) => row.date)) };
  }
  const ready = last(jobs.map((job) => forecast.get(job.id)?.readyOn)) ?? today;
  return { ...base, state: start ? 'ACTIVE' : 'PLANNED', start: start ?? ready, end: ready };
}

function materialUse(jobs, forecast) {
  return jobs.flatMap((job) => {
    if (!job.startedAt) {
      return (forecast.get(job.id)?.materials ?? []).map((row) => ({
        ...row,
        workOrderId: job.id
      }));
    }
    const used = new Map();
    for (const row of job.consumption) {
      used.set(row.itemId, (used.get(row.itemId) ?? 0) + row.quantity);
    }
    return [...used].map(([itemId, quantity]) => ({
      itemId,
      quantity: round(quantity, 3),
      status: 'USED',
      arrivesOn: null,
      toOrder: 0,
      workOrderId: job.id
    }));
  });
}

/** Pieces no stock or running job will cover, usually because some were rejected. */
function unplannedPieces(db, order, jobs) {
  if (!isOpenSale(order)) return 0;
  return sumBy(order.lines, (line) => {
    const coming = sumBy(
      jobs.filter((job) => job.salesOrderLineId === line.id && job.status !== 'COMPLETED'),
      (job) => job.quantity - job.completedQty - sumBy(job.stages, (stage) => stage.rejectedQty)
    );
    const inStock = onHand(db, line.itemId, { storeTypes: ['FINISHED_GOODS'] });
    return Math.max(0, Math.ceil(lineOpen(line) - coming - inStock));
  });
}

function outlookOf(order, expectedOn, today) {
  if (!isOpenSale(order)) return 'DELIVERED';
  if (!order.dueDate) return 'ON_TRACK';
  if (order.dueDate < today) return 'LATE';
  if (!expectedOn) return 'NOT_PLANNED';
  return expectedOn > order.dueDate ? 'AT_RISK' : 'ON_TRACK';
}

function scheduleOrder(db, order, forecast, today) {
  const jobs = db.where(
    'workOrders',
    (row) => row.salesOrderId === order.id && row.status !== 'CANCELLED'
  );
  const delivery = deliveryStep(db, order, jobs, forecast, today);
  const steps = jobs.length
    ? [materialStep(order, jobs, forecast, today), ...productionSteps(jobs, forecast), delivery]
    : [delivery];

  const unplanned = unplannedPieces(db, order, jobs);
  const isStuck = unplanned > 0 && jobs.every((job) => job.status === 'COMPLETED');
  const expectedOn = isStuck ? null : delivery.end;

  return {
    orderId: order.id,
    startedOn: day(order.confirmedAt) ?? order.orderDate,
    dueDate: order.dueDate || null,
    expectedOn,
    spareDays: order.dueDate && expectedOn ? daysBetween(expectedOn, order.dueDate) : null,
    outlook: outlookOf(order, expectedOn, today),
    unplanned,
    quantity: sumBy(order.lines, (row) => num(row.quantity)),
    steps,
    materials: materialUse(jobs, forecast)
  };
}

/**
 * Every open order, plus those delivered in the last month, laid out on the calendar.
 * Finished steps carry their real dates. The rest are forecast.
 */
export function orderSchedule(db) {
  const today = dayOf(db.now());
  const forecast = forecastProduction(db);
  const recent = addDays(today, -DELIVERED_DAYS);
  const orders = db
    .where(
      'salesOrders',
      (row) => isOpenSale(row) || (row.deliveredAt && dayOf(row.deliveredAt) >= recent)
    )
    .map((row) => scheduleOrder(db, row, forecast, today));
  return { today, orders };
}
