import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from './helpers.js';

const PEOPLE = {
  owner: 'Hamza Sheikh',
  manager: 'Ayesha Malik',
  store: 'Usman Tariq',
  seller: 'Sana Javed',
  buyer: 'Imran Qureshi',
  customers: 'Rabia Khan',
  suppliers: 'Zain Abbas'
};

function startTeam() {
  const api = startServer();
  const as = (person) => {
    api.db.setActor(PEOPLE[person]);
    return api;
  };
  const inbox = (person) => as(person).get('/notifications').items;
  return { api, as, inbox };
}

function jobFor(as, quantity) {
  const order = as('seller').post('/sales-orders', {
    customerId: 'cus-wholesale',
    dueDate: '2027-01-20',
    lines: [{ itemId: 'item-tshirt', quantity }]
  });
  as('seller').patch(`/sales-orders/${order.id}`, { status: 'CONFIRMED' });
  const [job] = as('manager').get(`/sales-orders/${order.id}/tracking`).workOrders;
  return { order, job };
}

test('one order passes from person to person until it is paid', () => {
  const { api, as, inbox } = startTeam();
  const { order, job } = jobFor(as, 100);
  assert.equal(inbox('manager')[0].kind, 'PLAN_ORDER');
  assert.equal(inbox('manager')[0].isToDo, true);
  assert.equal(inbox('seller').length, 0, 'nobody is told about their own work');

  as('manager').post(`/work-orders/${job.id}/release`);
  assert.equal(inbox('manager')[0].isToDo, false, 'planning is handled once the job is out');
  const request = as('manager').post('/material-requests', { workOrderId: job.id });
  assert.ok(request.lines.length > 1);
  assert.equal(inbox('store')[0].entityId, request.id);
  assert.throws(() => as('manager').post(`/work-orders/${job.id}/start`), /not issued everything/);

  const before = api.get('/inventory/on-hand', { itemId: request.lines[0].itemId }).items;
  const issued = as('store').post(`/material-requests/${request.id}/issue`);
  assert.equal(issued.status, 'ISSUED');
  assert.equal(inbox('store')[0].isToDo, false);
  assert.equal(inbox('manager')[0].kind, 'COLLECT_MATERIALS');
  assert.ok(before.length);

  as('manager').post(`/material-requests/${request.id}/confirm`);
  const started = as('manager').post(`/work-orders/${job.id}/start`);
  const taken = started.consumption.reduce((sum, row) => sum + row.quantity, 0);
  const asked = request.lines.reduce((sum, row) => sum + row.quantity, 0);
  assert.ok(Math.abs(taken - asked) < 0.01, 'materials are taken once, not twice');

  as('manager').post(`/work-orders/${job.id}/complete`);
  assert.equal(inbox('seller')[0].kind, 'DELIVER_ORDER');
  as('seller').post(`/sales-orders/${order.id}/deliveries`, {});
  const bill = inbox('customers')[0];
  assert.equal(bill.kind, 'COLLECT_PAYMENT');
  assert.equal(inbox('suppliers').length, 0, 'the other accountant is left alone');
  as('customers').post(`/invoices/${bill.entityId}/payments`, { amount: 94000 });
  assert.equal(inbox('customers')[0].isToDo, false);
  assert.equal(inbox('seller')[0].kind, 'CUSTOMER_PAID');
  assert.equal(inbox('owner')[0].kind, 'CUSTOMER_PAID');
});

test('missing materials go to purchasing and come back to the store', () => {
  const { as, inbox } = startTeam();
  const { job } = jobFor(as, 40000);
  const request = as('manager').post('/material-requests', { workOrderId: job.id });
  assert.ok(request.toBuy > 0);

  as('store').post(`/material-requests/${request.id}/ask-to-buy`);
  assert.equal(inbox('buyer')[0].kind, 'BUY_MATERIALS');
  const bought = as('buyer').post(`/material-requests/${request.id}/purchase-orders`);
  assert.equal(bought.toBuy, 0);
  assert.equal(inbox('buyer')[0].isToDo, false);
  assert.throws(
    () => as('buyer').post(`/material-requests/${request.id}/purchase-orders`),
    /Nothing needs/
  );

  for (const po of bought.purchaseOrders) {
    as('buyer').patch(`/purchase-orders/${po.id}`, { status: 'CONFIRMED' });
    as('store').post(`/purchase-orders/${po.id}/receive`, {});
  }
  assert.equal(inbox('suppliers').length, bought.purchaseOrders.length);
  assert.equal(inbox('manager')[0].kind, 'GOODS_ARRIVED');
  assert.equal(as('store').post(`/material-requests/${request.id}/issue`).status, 'ISSUED');
});

test('a part issue keeps the rest open, and cancelling the job returns the stock', () => {
  const { as } = startTeam();
  const { job } = jobFor(as, 100);
  const request = as('manager').post('/material-requests', { workOrderId: job.id });
  const [line] = request.lines;
  const stock = () => as('store').get(`/material-requests/${request.id}`).lines;
  const inStore = line.inStore;
  const partly = as('store').post(`/material-requests/${request.id}/issue`, {
    lines: [{ lineId: line.id, quantity: 1 }]
  });
  assert.equal(partly.status, 'PARTLY_ISSUED');
  assert.equal(stock()[0].inStore, inStore - 1);
  assert.throws(
    () =>
      as('store').post(`/material-requests/${request.id}/stop`, {
        status: 'DECLINED',
        reason: 'x'
      }),
    /issued already/
  );
  as('manager').post(`/work-orders/${job.id}/cancel`);
  assert.equal(stock()[0].inStore, inStore);
  assert.equal(as('manager').get(`/material-requests/${request.id}`).status, 'CANCELLED');
});

test('declining needs a reason and tells the person who asked', () => {
  const { as, inbox } = startTeam();
  const [{ id: itemId }] = as('store').get('/items', { type: 'RAW_MATERIAL' }).items;
  const request = as('manager').post('/material-requests', {
    storeId: 'store-raw',
    lines: [{ itemId, quantity: 2 }]
  });
  const stop = (body) => as('store').post(`/material-requests/${request.id}/stop`, body);
  assert.throws(() => stop({ status: 'DECLINED' }), /Say why/);
  assert.equal(stop({ status: 'DECLINED', reason: 'Kept for SO-1' }).status, 'DECLINED');
  assert.equal(inbox('manager')[0].message, 'Kept for SO-1');

  as('manager').post('/notifications/read');
  assert.equal(as('manager').get('/notifications/unread')['user-2'], undefined);
});

test('the demo opens with work waiting on each desk', () => {
  const { db, get } = startServer({ history: true });
  for (const name of ['Usman Tariq', 'Rabia Khan', 'Zain Abbas']) {
    db.setActor(name);
    assert.ok(
      get('/notifications').items.some((row) => row.isToDo),
      name
    );
  }
  assert.equal(get('/material-requests').items.length, 2);
});
