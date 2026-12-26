import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from './helpers.js';

const setStatus = (api, path, status) => api.patch(path, { status });

function confirmedOrder(api, itemId = 'item-tshirt', quantity = 100) {
  const order = api.post('/sales-orders', {
    customerId: 'cus-wholesale',
    dueDate: '2027-01-10',
    lines: [{ itemId, quantity: String(quantity) }]
  });
  return setStatus(api, `/sales-orders/${order.id}`, 'CONFIRMED');
}

function makeEverything(api, orderId) {
  for (const job of api.get(`/sales-orders/${orderId}/tracking`).workOrders) {
    api.post(`/work-orders/${job.id}/release`);
    api.post(`/work-orders/${job.id}/start`);
    api.post(`/work-orders/${job.id}/complete`);
  }
}

test('an order runs from confirmation to payment', () => {
  const api = startServer();
  const order = confirmedOrder(api);
  assert.equal(order.total, 94000);

  let tracking = api.get(`/sales-orders/${order.id}/tracking`);
  assert.equal(tracking.workOrders.length, 1);
  assert.equal(tracking.canDeliver, false);

  makeEverything(api, order.id);
  tracking = api.get(`/sales-orders/${order.id}/tracking`);
  assert.equal(tracking.canDeliver, true);
  assert.equal(tracking.currentStep, 'Delivered');

  const delivered = api.post(`/sales-orders/${order.id}/deliveries`, {});
  assert.equal(delivered.status, 'DELIVERED');
  assert.equal(delivered.progress, 100);

  const [invoice] = api.get('/invoices', { salesOrderId: order.id }).items;
  assert.equal(invoice.total, 94000);
  assert.ok(invoice.cost > 0 && invoice.cost < invoice.total);
  api.post(`/invoices/${invoice.id}/payments`, { amount: '94000' });
  assert.equal(api.get(`/invoices/${invoice.id}`).status, 'PAID');
  assert.throws(() => api.post(`/invoices/${invoice.id}/payments`, { amount: 1 }), /Only 0 is due/);
});

test('part deliveries keep the order open and invoice only what left', () => {
  const api = startServer();
  const order = confirmedOrder(api);
  makeEverything(api, order.id);
  const [line] = order.lines;
  const partly = api.post(`/sales-orders/${order.id}/deliveries`, {
    lines: [{ lineId: line.id, quantity: 40 }]
  });
  assert.equal(partly.status, 'PARTIALLY_DELIVERED');
  assert.equal(api.get('/invoices', { salesOrderId: order.id }).items[0].total, 37600);
  assert.throws(
    () =>
      api.post(`/sales-orders/${order.id}/deliveries`, {
        lines: [{ lineId: line.id, quantity: 61 }]
      }),
    /Only 60 is left/
  );
});

test('jeans go through washing and kurtis through embroidery', () => {
  const api = startServer();
  const stages = (itemId) =>
    api.post('/work-orders', { itemId, quantity: 50 }).stages.map((stage) => stage.name);
  assert.ok(stages('item-jeans').includes('Washing'));
  assert.ok(stages('item-kurti').includes('Embroidery'));
  assert.ok(!stages('item-tote').includes('Finishing'));
});

test('a stage cannot output more than the stage before it finished', () => {
  const api = startServer();
  const job = api.post('/work-orders', { itemId: 'item-polo', quantity: 100 });
  api.post(`/work-orders/${job.id}/release`);
  const { stages } = api.post(`/work-orders/${job.id}/start`);
  const record = (stage, goodQty, rejectedQty = 0) =>
    api.post(`/work-orders/${job.id}/logs`, { stageId: stage.id, goodQty, rejectedQty });

  assert.throws(() => record(stages[1], 10), /Only 0 pieces/);
  record(stages[0], 100);
  record(stages[1], 95, 5);
  assert.throws(() => record(stages[2], 96), /Only 95 pieces/);
  for (const stage of stages.slice(2)) record(stage, 95);

  const done = api.get(`/work-orders/${job.id}`);
  assert.equal(done.status, 'COMPLETED');
  assert.equal(done.completedQty, 95);
  assert.equal(api.get('/items/item-polo').onHand, 95);
});

test('shortages block production, draft a purchase order and clear once received', () => {
  const api = startServer();
  const check = api.get('/planning/build-check', { itemId: 'item-hoodie', quantity: 5000 });
  assert.equal(check.canMake, false);
  assert.ok(check.maxNow > 0 && check.maxNow < 5000);

  const job = api.post('/work-orders', { itemId: 'item-hoodie', quantity: 5000 });
  api.post(`/work-orders/${job.id}/release`);
  assert.throws(() => api.post(`/work-orders/${job.id}/start`), /Materials are short/);

  const lines = check.materials
    .filter((row) => row.shortage > 0)
    .map((row) => ({ itemId: row.itemId, quantity: row.shortage }));
  const drafts = api.post('/planning/purchase-drafts', { lines });
  assert.equal(new Set(drafts.map((row) => row.supplierId)).size, drafts.length);
  for (const draft of drafts) {
    setStatus(api, `/purchase-orders/${draft.id}`, 'CONFIRMED');
    api.post(`/purchase-orders/${draft.id}/receive`, {});
  }
  assert.equal(api.post(`/work-orders/${job.id}/start`).status, 'IN_PROGRESS');
});

test('a finished batch traces back to suppliers and forward to customers', () => {
  const api = startServer();
  const order = confirmedOrder(api);
  makeEverything(api, order.id);
  api.post(`/sales-orders/${order.id}/deliveries`, {});

  const [finished] = api.get('/inventory/batches', { itemId: 'item-tshirt' }).items;
  const back = api.get(`/inventory/batches/${finished.id}/trace`);
  const fabric = back.madeFrom.find((row) => row.itemId === 'item-fabric');
  assert.equal(fabric.supplier.name, 'Lahore Textile Mills');

  const forward = api.get(`/inventory/batches/${fabric.batchId}/trace`);
  assert.equal(forward.deliveredTo[0].customer.name, 'Northern Wholesale');
  assert.equal(forward.deliveredTo[0].quantity, 100);
});
