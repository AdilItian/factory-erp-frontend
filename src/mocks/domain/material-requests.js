import { conflict, invalid } from '../lib/http-error.js';
import { dayOf } from '../lib/dates.js';
import { num, round, sumBy } from '../lib/numbers.js';
import { logActivity } from './activity.js';
import { notify } from './notify.js';
import { currentUser } from './people.js';
import { draftPurchases } from './planning.js';
import { addMaterials, outstandingFor } from './production.js';
import { onOrderQty } from './purchasing.js';
import { issueStock, onHand, storeOfType } from './stock.js';

const OPEN = ['REQUESTED', 'PARTLY_ISSUED'];

export const isOpenRequest = (request) => OPEN.includes(request.status);
export const lineLeft = (line) => round(Math.max(0, line.quantity - line.issuedQty), 4);

const materials = (count) => `${count} material${count === 1 ? '' : 's'}`;

function log(db, request, action, message) {
  logActivity(db, {
    action,
    entity: 'materialRequests',
    entityId: request.id,
    code: request.code,
    message
  });
}

/** What suppliers still have to bring, with the drafts made for this very request. */
function comingFor(db, request, itemId) {
  const drafts = db.where(
    'purchaseOrders',
    (row) => row.materialRequestId === request.id && row.status === 'DRAFT'
  );
  const drafted = sumBy(drafts, (order) =>
    sumBy(
      order.lines.filter((line) => line.itemId === itemId),
      (line) => line.quantity
    )
  );
  return drafted + onOrderQty(db, itemId);
}

/** Each line with what the store has on the shelf and what is still missing. */
export function requestLines(db, request) {
  return request.lines.map((line) => {
    const left = isOpenRequest(request) ? lineLeft(line) : 0;
    const inStore = onHand(db, line.itemId, { storeId: request.storeId });
    return {
      ...line,
      left,
      inStore,
      canIssue: round(Math.min(left, inStore), 4),
      missing: round(Math.max(0, left - inStore), 4),
      coming: round(comingFor(db, request, line.itemId), 4)
    };
  });
}

/** Lines that are missing and not on their way yet. */
export const toBuy = (db, request) =>
  requestLines(db, request)
    .filter((line) => line.missing > line.coming + 1e-6)
    .map((line) => ({ itemId: line.itemId, quantity: Math.ceil(line.missing - line.coming) }));

function buildLines(db, lines) {
  const totals = new Map();
  for (const { itemId, quantity } of lines) {
    db.get('items', itemId, 'Material');
    if (num(quantity) <= 0) throw invalid('Quantity must be more than zero');
    totals.set(itemId, round((totals.get(itemId) ?? 0) + num(quantity), 4));
  }
  return [...totals].map(([itemId, quantity]) => ({
    id: db.nextId('requestLine'),
    itemId,
    quantity,
    issuedQty: 0
  }));
}

/** Asks a store for materials. For a work order the list comes from its recipe. */
export function createRequest(db, input) {
  const job = input.workOrderId ? db.get('workOrders', input.workOrderId, 'Work order') : null;
  if (job) {
    if (!['DRAFT', 'RELEASED'].includes(job.status)) {
      throw conflict('This job has its materials already');
    }
    const other = db.where(
      'materialRequests',
      (row) => row.workOrderId === job.id && isOpenRequest(row)
    )[0];
    if (other) throw conflict(`${other.code} already asks for these materials`);
  }
  const wanted = job
    ? outstandingFor(db, job).map((row) => ({ itemId: row.itemId, quantity: row.required }))
    : (input.lines ?? []);
  const lines = buildLines(db, wanted);
  if (!lines.length) throw invalid('Add at least one material');

  const store = input.storeId
    ? db.get('stores', input.storeId, 'Store')
    : storeOfType(db, 'RAW', job?.locationId);
  const request = db.insert('materialRequests', {
    code: db.nextCode('REQ'),
    status: 'REQUESTED',
    storeId: store.id,
    workOrderId: job?.id ?? null,
    requestedById: currentUser(db)?.id ?? null,
    requestedBy: db.actor(),
    neededBy: input.neededBy || dayOf(db.now()),
    purpose: input.purpose || (job ? `Materials for ${job.code}` : 'General use'),
    lines
  });
  log(db, request, 'REQUESTED', `Asked ${store.name} for ${materials(lines.length)}`);
  notify(db, {
    to: { role: 'role-store', storeId: store.id },
    kind: 'ISSUE_MATERIALS',
    entity: 'materialRequests',
    entityId: request.id,
    title: `${request.requestedBy} needs ${materials(lines.length)}`,
    message: `${request.purpose}. Check the shelf and issue them.`
  });
  return request;
}

function openRequest(db, id) {
  const request = db.get('materialRequests', id, 'Material request');
  if (!isOpenRequest(request)) throw conflict('This request is already finished');
  return request;
}

/** Hands materials over. Without lines, everything the store has. The rest stays open. */
export function issueRequest(db, id, input = {}) {
  const request = openRequest(db, id);
  const asked = new Map((input.lines ?? []).map((row) => [row.lineId, num(row.quantity)]));
  const leaving = requestLines(db, request)
    .map((line) => ({ line, quantity: input.lines ? (asked.get(line.id) ?? 0) : line.canIssue }))
    .filter((row) => row.quantity > 0);
  if (!leaving.length) throw conflict('None of these materials are in the store yet');

  const job = db.find('workOrders', request.workOrderId);
  const note = db.insert('mins', {
    code: db.nextCode('MIN'),
    status: 'POSTED',
    docDate: dayOf(db.now()),
    storeId: request.storeId,
    issuedTo: request.requestedBy,
    reference: request.code,
    notes: request.purpose,
    materialRequestId: request.id,
    lines: leaving.map(({ line, quantity }) => ({
      id: db.nextId('docLine'),
      itemId: line.itemId,
      quantity
    }))
  });
  for (const { line, quantity } of leaving) {
    if (quantity > line.left + 1e-6) throw conflict(`Only ${line.left} is still needed`);
    const used = issueStock(db, {
      itemId: line.itemId,
      storeId: request.storeId,
      quantity,
      movementType: job ? 'PRODUCTION_ISSUE' : 'MATERIAL_ISSUE',
      ref: job
        ? { type: 'WORK_ORDER', id: job.id, code: job.code }
        : { type: 'MIN', id: note.id, code: note.code }
    });
    if (job) addMaterials(db, job, used);
    const row = request.lines.find((entry) => entry.id === line.id);
    row.issuedQty = round(row.issuedQty + quantity, 4);
  }

  const isComplete = request.lines.every((line) => lineLeft(line) === 0);
  db.update('materialRequests', id, { status: isComplete ? 'ISSUED' : 'PARTLY_ISSUED' });
  const waiting = request.lines.filter((line) => lineLeft(line) > 0).length;
  log(
    db,
    request,
    'ISSUED',
    isComplete
      ? `All materials issued on ${note.code}`
      : `${materials(leaving.length)} issued on ${note.code}, ${waiting} still to come`
  );
  notify(db, {
    to: [request.requestedById],
    kind: isComplete ? 'COLLECT_MATERIALS' : 'PARTLY_ISSUED',
    entity: 'materialRequests',
    entityId: id,
    title: isComplete ? 'Your materials are ready' : 'Part of your materials are ready',
    message: isComplete
      ? `${request.code} is complete. Confirm that you received them.`
      : `${request.code}: ${materials(waiting)} still to come.`
  });
  return request;
}

/** The store asks purchasing to buy what the shelf does not have. */
export function askToBuy(db, id) {
  const request = openRequest(db, id);
  const lines = toBuy(db, request);
  if (!lines.length) throw conflict('Nothing is missing, or it is already on order');
  db.update('materialRequests', id, { buyAskedAt: db.timestamp() });
  log(db, request, 'ASKED_TO_BUY', `Asked purchasing to buy ${materials(lines.length)}`);
  notify(db, {
    to: { role: 'role-buyer' },
    kind: 'BUY_MATERIALS',
    entity: 'materialRequests',
    entityId: id,
    title: `Please buy ${materials(lines.length)}`,
    message: `${request.purpose}. The store does not have enough.`
  });
  notify(db, {
    to: [request.requestedById],
    kind: 'WAITING_FOR_PURCHASE',
    entity: 'materialRequests',
    entityId: id,
    title: `${materials(lines.length)} must be bought first`,
    message: `Purchasing was asked to order them for ${request.code}.`
  });
  return request;
}

/** One draft purchase order per supplier, tied to the request so everyone can follow it. */
export function buyForRequest(db, id) {
  const request = openRequest(db, id);
  const orders = draftPurchases(db, { lines: toBuy(db, request) });
  for (const order of orders) {
    db.update('purchaseOrders', order.id, {
      materialRequestId: id,
      notes: `For ${request.code}, asked by ${request.requestedBy}`
    });
  }
  log(db, request, 'ORDERED', `Purchase orders made: ${orders.map((row) => row.code).join(', ')}`);
  return request;
}

/** The person who asked confirms the materials reached them. */
export function confirmRequest(db, id) {
  const request = db.get('materialRequests', id, 'Material request');
  if (request.status !== 'ISSUED') throw conflict('The store has not issued everything yet');
  db.update('materialRequests', id, { status: 'RECEIVED', receivedAt: db.timestamp() });
  log(db, request, 'RECEIVED', 'Materials received by the person who asked');
  notify(db, {
    to: { role: 'role-store', storeId: request.storeId },
    kind: 'REQUEST_CLOSED',
    entity: 'materialRequests',
    entityId: id,
    title: `${request.code} is complete`,
    message: `${db.actor()} confirmed that everything arrived.`
  });
  return request;
}

/** The store says no, or the person who asked takes it back. */
export function stopRequest(db, id, { status, reason = '' }) {
  const request = openRequest(db, id);
  if (request.status === 'PARTLY_ISSUED') {
    throw conflict('Part of this was issued already, so it can no longer be stopped');
  }
  const isDeclined = status === 'DECLINED';
  if (isDeclined && !reason.trim()) throw invalid('Say why, so the person knows what to do');
  db.update('materialRequests', id, { status, reason });
  log(db, request, status, isDeclined ? `Declined: ${reason}` : 'Request cancelled');
  notify(db, {
    to: isDeclined ? [request.requestedById] : { role: 'role-store', storeId: request.storeId },
    kind: `REQUEST_${status}`,
    entity: 'materialRequests',
    entityId: id,
    title: `${request.code} was ${isDeclined ? 'declined' : 'cancelled'}`,
    message: isDeclined ? reason : 'You do not need to issue anything for it.'
  });
  return request;
}
