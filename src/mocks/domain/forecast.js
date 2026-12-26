import { addDays, dayOf } from '../lib/dates.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { requirementsFor } from './production.js';
import { isOpenPurchase } from './purchasing.js';
import { onHand } from './stock.js';

const HORIZON_DAYS = 730;
const DEFAULT_CAPACITY = 500;
const NOT_STARTED = ['DRAFT', 'RELEASED'];

/** Days the factory works, from today on. Sundays are off. Positions in this list are "slots". */
function workingDays(today) {
  return Array.from({ length: HORIZON_DAYS }, (_, i) => addDays(today, i)).filter(
    (day) => new Date(`${day}T12:00:00`).getDay() !== 0
  );
}

/** Finds the first free stretch at a station and books it. */
function book(bookings, earliest, length) {
  let start = earliest;
  for (const slot of bookings) {
    if (slot.start - start >= length) break;
    start = Math.max(start, slot.end);
  }
  const booked = { start, end: start + length };
  bookings.push(booked);
  bookings.sort((a, b) => a.start - b.start);
  return booked;
}

/** Stock on hand first, then purchases on their way, shared out one job at a time. */
function createMaterialPool(db, today) {
  const free = new Map();
  const incoming = db
    .where('purchaseOrders', isOpenPurchase)
    .flatMap((order) =>
      order.lines.map((line) => ({
        itemId: line.itemId,
        purchaseOrderId: order.id,
        left: num(line.quantity) - num(line.receivedQty),
        arrivesOn: order.expectedDate > today ? order.expectedDate : addDays(today, 1)
      }))
    )
    .sort((a, b) => a.arrivesOn.localeCompare(b.arrivesOn));

  return function reserve({ itemId, required }) {
    const inStock = free.get(itemId) ?? onHand(db, itemId, { storeTypes: ['RAW', 'PACKAGING'] });
    const fromStock = Math.min(required, inStock);
    free.set(itemId, inStock - fromStock);
    let missing = round(required - fromStock, 3);
    const row = { itemId, quantity: required, status: 'IN_STOCK', arrivesOn: null, toOrder: 0 };

    for (const line of incoming) {
      if (missing <= 0) break;
      if (line.itemId !== itemId || line.left <= 0) continue;
      const taken = Math.min(missing, line.left);
      line.left -= taken;
      missing = round(missing - taken, 3);
      Object.assign(row, {
        status: 'ON_ORDER',
        arrivesOn: line.arrivesOn,
        purchaseOrderId: line.purchaseOrderId
      });
    }
    if (missing > 0) {
      const lead = Math.max(1, num(db.find('items', itemId)?.leadTimeDays, 7));
      Object.assign(row, {
        status: 'NOT_ORDERED',
        arrivesOn: addDays(today, lead),
        toOrder: missing
      });
    }
    return row;
  };
}

/** Pieces still to pass through a stage, allowing for those already rejected before it. */
const piecesLeft = (order, index) =>
  Math.max(
    0,
    num(order.quantity) -
      sumBy(order.stages.slice(0, index), (row) => row.rejectedQty) -
      order.stages[index].goodQty -
      order.stages[index].rejectedQty
  );

/**
 * When each open job should pass each station. Running jobs go first, then the most urgent.
 * A job waits for its materials, for its turn at a station, and moves on the next working day.
 * Returns a map of work order id to `{ materials, stages: { [stageId]: { start, end } } }`.
 */
export function forecastProduction(db) {
  const today = dayOf(db.now());
  const days = workingDays(today);
  const dayAt = (slot) => days[Math.min(days.length - 1, Math.max(0, Math.floor(slot)))];
  const slotOn = (day) =>
    Math.max(
      0,
      days.findIndex((row) => row >= day)
    );
  const reserve = createMaterialPool(db, today);
  const stations = new Map();

  const urgency = (order) =>
    db.find('salesOrders', order.salesOrderId)?.dueDate || order.dueDate || '9999';
  const byUrgency = (a, b) => urgency(a).localeCompare(urgency(b));
  const jobs = [
    ...db.where('workOrders', (row) => row.status === 'IN_PROGRESS').sort(byUrgency),
    ...db.where('workOrders', (row) => NOT_STARTED.includes(row.status)).sort(byUrgency)
  ];

  return new Map(
    jobs.map((order) => {
      const materials = NOT_STARTED.includes(order.status)
        ? requirementsFor(db, db.get('boms', order.bomId), order.quantity).map(reserve)
        : [];
      let earliest = Math.max(
        0,
        ...materials.filter((row) => row.arrivesOn).map((row) => slotOn(row.arrivesOn))
      );
      const stages = {};
      order.stages.forEach((stage, index) => {
        const left = piecesLeft(order, index);
        if (stage.completedAt || left <= 0) return;
        const capacity =
          num(db.find('workCenters', stage.workCenterId)?.capacityPerDay) || DEFAULT_CAPACITY;
        if (!stations.has(stage.workCenterId)) stations.set(stage.workCenterId, []);
        const slot = book(stations.get(stage.workCenterId), earliest, left / capacity);
        stages[stage.id] = { start: dayAt(slot.start), end: dayAt(slot.end - 0.0001) };
        earliest = Math.max(slot.end, Math.floor(slot.start) + 1);
      });
      return [order.id, { materials, stages, readyOn: dayAt(earliest) }];
    })
  );
}
