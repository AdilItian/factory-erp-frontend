import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REPORT_KEYS } from '../domain/reports.js';
import { startServer } from './helpers.js';

const DAYS = ['2026-12-25T10:00:00', '2027-01-03T09:00:00', '2027-02-28T18:00:00'];

for (const now of DAYS) {
  test(`sample history is consistent on ${now.slice(0, 10)}`, () => {
    const api = startServer({ now, history: true });

    const booked = new Map();
    for (const row of api.db.all('ledger')) {
      const key = `${row.itemId}|${row.storeId}|${row.batchId}`;
      booked.set(key, (booked.get(key) ?? 0) + row.quantity);
    }
    for (const [key, quantity] of booked) {
      const balance = api.db.find('balances', key)?.quantity ?? 0;
      assert.ok(
        Math.abs(balance - quantity) < 0.01,
        `${key}: ${balance} in stock, ${quantity} booked`
      );
      assert.ok(balance >= 0);
    }

    const data = api.get('/analytics/overview');
    assert.ok(data.production.active > 0, 'jobs are running');
    assert.ok(data.orders.late > 0, 'an order is late');
    assert.ok(data.stock.short > 0, 'a material is short');
    assert.ok(data.month.revenue > data.month.cost);
    assert.equal(data.trend.length, 6);

    for (const key of REPORT_KEYS) {
      const report = api.get(`/reports/${key}`, { from: '2026-01-01', to: '2027-12-31' });
      assert.ok(report.rows.length > 0, `${key} has rows`);
      assert.ok(
        report.rows.every((row) => row.id),
        `${key} rows have ids`
      );
    }
    assert.ok(JSON.stringify(api.db.exportState()).length < 4_000_000, 'fits in browser storage');
  });
}

test('search finds one word across record types', () => {
  const api = startServer({ history: true });
  const entities = new Set(api.get('/search', { q: 'hoodie' }).map((row) => row.entity));
  for (const entity of ['items', 'boms', 'workOrders', 'batches'])
    assert.ok(entities.has(entity), entity);
  assert.deepEqual(api.get('/search', { q: '  ' }), []);
});
