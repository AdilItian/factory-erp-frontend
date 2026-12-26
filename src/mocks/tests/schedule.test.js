import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from './helpers.js';

function order(api, { itemId = 'item-tshirt', quantity = 100, dueDate = '2027-01-20' } = {}) {
  const { id } = api.post('/sales-orders', {
    customerId: 'cus-wholesale',
    dueDate,
    lines: [{ itemId, quantity }]
  });
  api.patch(`/sales-orders/${id}`, { status: 'CONFIRMED' });
  return id;
}
const scheduled = (api, id) =>
  api.get('/planning/order-schedule').orders.find((row) => row.order.id === id);
const start = (api, id) => {
  const [job] = api.get(`/sales-orders/${id}/tracking`).workOrders;
  api.post(`/work-orders/${job.id}/release`);
  return api.post(`/work-orders/${job.id}/start`);
};

test('a new order gets a date for every step, one after another', () => {
  const api = startServer();
  const row = scheduled(api, order(api));
  assert.equal(row.outlook, 'ON_TRACK');
  assert.deepEqual([row.steps[0].key, row.steps.at(-1).key], ['MATERIALS', 'DELIVERY']);
  const starts = row.steps.map((step) => step.start);
  assert.deepEqual(starts, starts.toSorted());
  assert.ok(row.steps.every((step) => step.start && step.end && step.start <= step.end));
  assert.equal(row.expectedOn, row.steps.at(-1).end);
});

test('nothing is planned on a Sunday', () => {
  const api = startServer();
  const row = scheduled(api, order(api, { quantity: 2000 }));
  const sundays = row.steps.flatMap((step) => [step.start, step.end]);
  assert.ok(sundays.every((day) => new Date(`${day}T12:00:00`).getDay() !== 0));
});

test('missing materials push the order back by the supplier lead time', () => {
  const api = startServer();
  const small = scheduled(api, order(api, { itemId: 'item-hoodie', quantity: 50 }));
  const large = scheduled(api, order(api, { itemId: 'item-hoodie', quantity: 5000 }));
  assert.ok(small.materials.every((row) => row.status === 'IN_STOCK'));
  assert.ok(large.materials.some((row) => row.status === 'NOT_ORDERED' && row.toOrder > 0));
  assert.ok(large.steps[1].start > small.steps[1].start);
});

test('two jobs do not use the same station capacity', () => {
  const api = startServer();
  const urgent = order(api, { quantity: 1300, dueDate: '2027-01-05' });
  const alone = scheduled(api, urgent).expectedOn;
  const later = order(api, { quantity: 1300, dueDate: '2027-02-05' });
  assert.equal(scheduled(api, urgent).expectedOn, alone);
  assert.ok(scheduled(api, later).expectedOn > alone);
});

test('an order that cannot be ready by its due date is at risk', () => {
  const api = startServer();
  const row = scheduled(api, order(api, { dueDate: '2026-12-26' }));
  assert.equal(row.outlook, 'AT_RISK');
  assert.ok(row.spareDays < 0);
});

test('started and delivered work shows real dates and materials used', () => {
  const api = startServer();
  const id = order(api);
  const job = start(api, id);
  let row = scheduled(api, id);
  assert.equal(row.steps[0].state, 'DONE');
  assert.ok(row.materials.length && row.materials.every((use) => use.status === 'USED'));

  api.post(`/work-orders/${job.id}/complete`);
  api.post(`/sales-orders/${id}/deliveries`, {});
  row = scheduled(api, id);
  assert.equal(row.outlook, 'DELIVERED');
  assert.ok(row.steps.every((step) => step.state === 'DONE' && step.end === '2026-12-25'));
});
