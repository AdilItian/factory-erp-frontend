import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from './helpers.js';

test('records in use cannot be deleted', () => {
  const api = startServer();
  assert.throws(() => api.remove('/items/item-fabric'), /in use/);
  assert.throws(() => api.remove('/suppliers/sup-textile'), /in use/);
  assert.throws(() => api.remove('/item-categories/cat-gents'), /in use/);
  assert.throws(() => api.remove('/uoms/uom-pcs'), /in use/);
});

test('codes are unique', () => {
  const api = startServer();
  assert.throws(() => api.post('/items', { code: 'tshirt-basic', name: 'Copy' }), /already used/);
});

test('a failed request changes nothing', () => {
  const api = startServer();
  const before = JSON.stringify(api.db.exportState());
  const res = api.handle({
    method: 'POST',
    path: '/warehouse/transfers',
    body: {
      fromStoreId: 'store-raw',
      toStoreId: 'store-fg',
      lines: [
        { itemId: 'item-fabric', quantity: 5 },
        { itemId: 'missing', quantity: 1 }
      ]
    }
  });
  assert.equal(res.status, 404);
  assert.equal(JSON.stringify(api.db.exportState()), before);
});

test('posting a transfer moves stock and locks the document', () => {
  const api = startServer();
  const doc = api.post('/warehouse/transfers', {
    fromStoreId: 'store-raw',
    toStoreId: 'store-scrap',
    lines: [{ itemId: 'item-fabric', quantity: '25' }]
  });
  api.patch(`/warehouse/transfers/${doc.id}`, { status: 'POSTED' });
  const [scrap] = api.get('/inventory/on-hand', { storeId: 'store-scrap' }).items;
  assert.equal(scrap.quantity, 25);
  assert.throws(
    () => api.patch(`/warehouse/transfers/${doc.id}`, { notes: 'x' }),
    /cannot be changed/
  );
});

test('adjustments are signed and cannot take stock below zero', () => {
  const api = startServer();
  const adjust = (quantity) =>
    api.post('/inventory/adjustments', {
      storeId: 'store-raw',
      reason: 'Count',
      lines: [{ itemId: 'item-canvas', quantity }]
    });
  const before = api.get('/items/item-canvas').onHand;
  adjust('-50');
  assert.equal(api.get('/items/item-canvas').onHand, before - 50);
  adjust('20');
  assert.equal(api.get('/items/item-canvas').onHand, before - 30);
  assert.throws(() => adjust(-1e6), /Not enough/);
});

test('outlet sales use outlet stock, and refunds cannot exceed what was bought', () => {
  const api = startServer();
  const sell = (quantity) =>
    api.post('/pos/sales', { locationId: 'loc-isb', lines: [{ itemId: 'item-tote', quantity }] });
  assert.throws(() => sell(1), /Only 0/);
  api.post('/inventory/opening', {
    storeId: 'store-isb',
    lines: [{ itemId: 'item-tote', quantity: 10, unitCost: 300 }]
  });
  const sale = sell(2);
  assert.equal(sale.total, 1980);
  const back = api.post('/pos/returns', {
    saleId: sale.id,
    lines: [{ itemId: 'item-tote', quantity: 3, unitPrice: 990 }]
  });
  assert.throws(() => api.post(`/pos/returns/${back.id}/refund`), /more than the customer bought/);
});

test('any new kind of product works with its own unit, recipe and route', () => {
  const api = startServer();
  const category = api.post('/item-categories', { code: 'caps', name: 'Caps' });
  const cap = api.post('/items', {
    code: 'cap-01',
    name: 'Sports cap',
    type: 'FINISHED_GOOD',
    categoryId: category.id,
    baseUomId: 'uom-pcs',
    salesPrice: '450.50'
  });
  assert.equal(cap.salesPrice, 450.5);
  const recipe = api.post('/boms', {
    name: 'Cap recipe',
    itemId: cap.id,
    outputQty: '1',
    lines: [{ itemId: 'item-twill', quantity: '0.2', scrapPercent: '5' }],
    routing: [{ workCenterId: 'wc-cut' }, { workCenterId: 'wc-pack' }]
  });
  assert.equal(recipe.materialCost, 117.6);
  const job = api.post('/work-orders', { itemId: cap.id, quantity: 10 });
  assert.deepEqual(
    job.stages.map((stage) => stage.name),
    ['Cutting', 'Packing']
  );
});
