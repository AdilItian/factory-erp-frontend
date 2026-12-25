import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joinChoices, splitChoices } from '../../lib/choice-list.js';
import { listRows, matchingRows } from '../../lib/list-rows.js';
import { pageNumbers } from '../../lib/page-numbers.js';
import { startServer } from './helpers.js';

const ROWS = [
  { id: 1, status: 'DRAFT', city: 'Lahore, Punjab', total: 50, date: '2026-12-01', isLate: false },
  { id: 2, status: 'CONFIRMED', city: 'Karachi', total: 150, date: '2026-12-10', isLate: true },
  { id: 3, status: 'CLOSED', city: 'Karachi', total: 250, date: null, isLate: false }
];
const ids = (params) => matchingRows(ROWS, params).map((row) => row.id);

test('several choices in one filter match any of them', () => {
  assert.deepEqual(ids({ status: 'DRAFT,CLOSED' }), [1, 3]);
  assert.deepEqual(ids({ isLate: 'true' }), [2]);
});

test('a choice with a comma in it stays one choice', () => {
  const value = joinChoices(['Lahore, Punjab', 'Multan']);
  assert.deepEqual(splitChoices(value), ['Lahore, Punjab', 'Multan']);
  assert.deepEqual(ids({ city: value }), [1]);
});

test('ranges include both ends and leave out rows without a value', () => {
  assert.deepEqual(ids({ totalMin: '50', totalMax: '150' }), [1, 2]);
  assert.deepEqual(ids({ dateFrom: '2026-12-01' }), [1, 2]);
  assert.deepEqual(ids({ dateTo: '2026-12-09' }), [1]);
});

test('filters and search narrow together, and paging counts what is left', () => {
  assert.deepEqual(ids({ search: 'karachi', totalMin: '200' }), [3]);
  const page = listRows(ROWS, { city: 'Karachi', page: 2, limit: 1 });
  assert.equal(page.total, 2);
  assert.deepEqual(page.items, [ROWS[2]]);
});

test('page buttons keep the ends and the neighbours', () => {
  assert.deepEqual(pageNumbers(1, 3), [1, 2, 3]);
  assert.deepEqual(pageNumbers(5, 9), [1, 'gap-4', 4, 5, 6, 'gap-9', 9]);
  assert.deepEqual(pageNumbers(3, 5), [1, 2, 3, 4, 5]);
});

test('list endpoints apply the filters the screens send', () => {
  const api = startServer({ history: true });
  const orders = api.get('/purchase-orders', { totalMin: 100000, status: 'RECEIVED,CLOSED' });
  assert.ok(orders.total > 0);
  assert.ok(orders.items.every((row) => row.total >= 100000));
  assert.ok(orders.items.every((row) => ['RECEIVED', 'CLOSED'].includes(row.status)));

  const day = '2026-12-24';
  const moves = api.get('/inventory/ledger', { atFrom: day, atTo: day });
  assert.ok(moves.total > 0);
  assert.ok(moves.items.every((row) => row.itemType));

  const batches = api.get('/inventory/batches', { inStock: 'true' });
  assert.ok(batches.total > 0 && batches.items.every((row) => row.remaining > 0));
});
