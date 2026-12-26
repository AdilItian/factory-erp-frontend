import {
  askToBuy,
  buyForRequest,
  confirmRequest,
  createRequest,
  issueRequest,
  stopRequest
} from '../domain/material-requests.js';
import { markRead, myNotifications, unreadByPerson } from '../domain/notifications.js';
import { listRows } from '../../lib/list-rows.js';
import { detailOf, listOf } from './crud.js';
import { materialRequest } from './hydrate.js';

const ROOT = '/material-requests';
const step =
  (action) =>
  ({ db, params, body }) =>
    materialRequest(db, action(db, params.id, body));

/** Material requests between people, and the messages that tell them about each step. */
export const teamworkRoutes = [
  ['GET', ROOT, listOf('materialRequests', { hydrate: materialRequest, newestFirst: true })],
  [
    'GET',
    `${ROOT}/:id`,
    detailOf('materialRequests', { hydrate: materialRequest, label: 'Material request' })
  ],
  ['POST', ROOT, ({ db, body }) => materialRequest(db, createRequest(db, body))],
  ['POST', `${ROOT}/:id/issue`, step(issueRequest)],
  ['POST', `${ROOT}/:id/ask-to-buy`, step(askToBuy)],
  ['POST', `${ROOT}/:id/purchase-orders`, step(buyForRequest)],
  ['POST', `${ROOT}/:id/confirm`, step(confirmRequest)],
  ['POST', `${ROOT}/:id/stop`, step(stopRequest)],

  ['GET', '/notifications', ({ db, query }) => listRows(myNotifications(db), query)],
  ['GET', '/notifications/unread', ({ db }) => unreadByPerson(db)],
  ['POST', '/notifications/read', ({ db }) => markRead(db)],
  ['POST', '/notifications/:id/read', ({ db, params }) => markRead(db, params.id)]
];
