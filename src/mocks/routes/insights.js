import { listAlerts } from '../domain/alerts.js';
import { overview } from '../domain/analytics.js';
import { runReport } from '../domain/reports.js';
import { searchEverything } from '../domain/search.js';
import { listOf } from './crud.js';
import { ref } from './hydrate.js';

export const insightRoutes = [
  [
    'GET',
    '/analytics/overview',
    ({ db }) => {
      const data = overview(db);
      return {
        ...data,
        topProducts: data.topProducts.map((row) => ({ ...row, item: ref(db, 'items', row.itemId) }))
      };
    }
  ],
  ['GET', '/reports/:key', ({ db, params, query }) => runReport(db, params.key, query)],
  ['GET', '/search', ({ db, query }) => searchEverything(db, query.q)],
  ['GET', '/alerts', ({ db }) => listAlerts(db)],
  ['GET', '/activity', listOf('activity', { newestFirst: true })]
];
