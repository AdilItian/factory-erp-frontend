import { isOpenRequest, toBuy } from './material-requests.js';
import { isOpenPurchase, purchaseDue } from './purchasing.js';
import { invoiceDue, isOpenSale } from './sales.js';
import { currentUser } from './people.js';

/** A message that asks for something stays in "To do" until this says it is handled. */
const IS_HANDLED = {
  PLAN_ORDER: (db, order) =>
    !isOpenSale(order) ||
    !db.where('workOrders', (row) => row.salesOrderId === order.id && row.status === 'DRAFT')
      .length,
  ISSUE_MATERIALS: (_db, request) => !isOpenRequest(request),
  BUY_MATERIALS: (db, request) => !isOpenRequest(request) || !toBuy(db, request).length,
  EXPECT_DELIVERY: (_db, order) => !isOpenPurchase(order),
  COLLECT_MATERIALS: (_db, request) => request.status !== 'ISSUED',
  PAY_SUPPLIER: (_db, order) => purchaseDue(order) <= 0,
  DELIVER_ORDER: (_db, order) => !isOpenSale(order),
  COLLECT_PAYMENT: (_db, invoice) => invoiceDue(invoice) <= 0
};

function isOpenTask(db, row) {
  const isHandled = IS_HANDLED[row.kind];
  const record = db.find(row.entity, row.entityId);
  return Boolean(isHandled && record) && !isHandled(db, record);
}

/** The signed-in person's messages, newest first. */
export function myNotifications(db) {
  const me = currentUser(db);
  if (!me) return [];
  return db
    .where('notifications', (row) => row.userId === me.id)
    .reverse()
    .map((row) => ({ ...row, isToDo: isOpenTask(db, row) }));
}

export function unreadByPerson(db) {
  const counts = {};
  for (const row of db.where('notifications', (entry) => !entry.readAt)) {
    counts[row.userId] = (counts[row.userId] ?? 0) + 1;
  }
  return counts;
}

/** Marks one message read, or all of them without an id. */
export function markRead(db, id) {
  const me = currentUser(db);
  const rows = db.where(
    'notifications',
    (row) => row.userId === me?.id && !row.readAt && (!id || row.id === id)
  );
  for (const row of rows) db.update('notifications', row.id, { readAt: db.timestamp() });
  return { read: rows.length };
}
