import { findSetupList } from '../../features/setup/constants/setup-lists.js';
import {
  createSerialRun,
  removeSetupRow,
  saveSetupRow,
  serialRun,
  setupOptions,
  setupRow
} from '../domain/setup.js';
import { notFound } from '../lib/http-error.js';
import { detailOf, listOf } from './crud.js';

const tablesIn = ({ tables = '' }) => tables.split(',').filter(Boolean);

/** Runs a handler with the setup list named in the URL. */
const withList = (handler) => (request) => {
  const list = findSetupList(request.params.list);
  if (!list) throw notFound('Setup list');
  return handler(list, request);
};

export const setupRoutes = [
  ['GET', '/setup/options', ({ db, query }) => setupOptions(db, tablesIn(query))],
  [
    'GET',
    '/setup/counts',
    ({ db, query }) =>
      Object.fromEntries(tablesIn(query).map((table) => [table, db.all(table).length]))
  ],
  ['GET', '/setup/serial-runs', listOf('serialRuns', { hydrate: serialRun, newestFirst: true })],
  ['POST', '/setup/serial-runs', ({ db, body }) => createSerialRun(db, body)],

  [
    'GET',
    '/setup/lists/:list',
    withList((list, request) => listOf(list.key, { hydrate: setupRow(list) })(request))
  ],
  [
    'GET',
    '/setup/lists/:list/:id',
    withList((list, request) =>
      detailOf(list.key, { hydrate: setupRow(list), label: list.title })(request)
    )
  ],
  ['POST', '/setup/lists/:list', withList((list, { db, body }) => saveSetupRow(db, list, body))],
  [
    'PATCH',
    '/setup/lists/:list/:id',
    withList((list, { db, params, body }) => saveSetupRow(db, list, body, params.id))
  ],
  [
    'DELETE',
    '/setup/lists/:list/:id',
    withList((list, { db, params }) => removeSetupRow(db, list, params.id))
  ]
];
