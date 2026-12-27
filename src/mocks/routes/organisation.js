import { setupUses } from '../domain/setup.js';
import { conflict } from '../lib/http-error.js';
import { crud } from './crud.js';
import { user, withRefs } from './hydrate.js';

const byLocation = (row, id) => row.locationId === id;
const session = (db, account) => ({
  accessToken: 'demo-session',
  refreshToken: 'demo-session',
  user: user(db, account)
});
const accountFor = (db, email) =>
  db.where('users', (row) => row.email === email)[0] ?? db.all('users')[0];
const done = () => ({ success: true });

export const organisationRoutes = [
  ['POST', '/auth/login', ({ db, body }) => session(db, accountFor(db, body.email))],
  ['POST', '/auth/register', ({ db, body }) => session(db, accountFor(db, body.email))],
  ['POST', '/auth/refresh', ({ db }) => session(db, db.all('users')[0])],
  ['POST', '/auth/logout', done],
  ['POST', '/auth/forgot-password', done],
  ['POST', '/auth/reset-password', done],
  ['POST', '/auth/change-password', done],

  ['GET', '/users/me', ({ db }) => user(db, db.all('users')[0])],
  [
    'POST',
    '/users/invite',
    ({ db, body }) => {
      if (db.where('users', (row) => row.email === body.email).length) {
        throw conflict('This email already has access');
      }
      return user(db, db.insert('users', { isActive: true, ...body }));
    }
  ],
  ...crud('/users', 'users', { label: 'User', hydrate: user, newestFirst: false }),

  [
    'POST',
    '/roles/assign',
    ({ db, body }) => user(db, db.update('users', body.userId, { roleId: body.roleId }))
  ],
  [
    'POST',
    '/roles/revoke',
    ({ db, body }) => user(db, db.update('users', body.userId, { roleId: null }))
  ],
  // The roles client reads a bare array.
  ['GET', '/roles', ({ db }) => db.all('roles')],
  ...crud('/roles', 'roles', {
    label: 'Role',
    usedBy: [['users', (row, id) => row.roleId === id]]
  }),

  ['GET', '/locations/me', ({ db }) => db.all('locations')],
  [
    'GET',
    '/locations/:id/users',
    ({ db, params }) => db.where('users', (row) => row.locationIds?.includes(params.id))
  ],
  [
    'POST',
    '/locations/:id/users',
    ({ db, params, body }) => {
      const account = db.get('users', body.userId, 'User');
      const locationIds = [...new Set([...(account.locationIds ?? []), params.id])];
      return user(db, db.update('users', account.id, { locationIds }));
    }
  ],
  [
    'DELETE',
    '/locations/:id/users/:userId',
    ({ db, params }) => {
      const account = db.get('users', params.userId, 'User');
      const locationIds = (account.locationIds ?? []).filter((id) => id !== params.id);
      return user(db, db.update('users', account.id, { locationIds }));
    }
  ],
  ...crud('/locations', 'locations', {
    label: 'Location',
    usedBy: [
      ['stores', byLocation],
      ['workOrders', byLocation],
      ['salesOrders', byLocation],
      ['posSales', byLocation],
      ...setupUses('locations')
    ]
  }),
  ...crud('/departments', 'departments', {
    label: 'Department',
    hydrate: withRefs({ location: ['locations'] }),
    usedBy: setupUses('departments')
  }),
  [
    'POST',
    '/stores/provision/:locationId',
    ({ db, params }) => {
      const location = db.get('locations', params.locationId, 'Location');
      const types = location.type === 'OUTLET' ? ['OUTLET_FLOOR'] : ['RAW', 'FINISHED_GOODS'];
      return types
        .filter(
          (type) =>
            !db.where('stores', (row) => row.locationId === location.id && row.type === type).length
        )
        .map((type) =>
          db.insert('stores', {
            code: `${location.code}-${type}`,
            name: `${location.name} ${type === 'RAW' ? 'materials' : 'finished goods'}`,
            type,
            locationId: location.id,
            isDefault: true,
            isActive: true
          })
        );
    }
  ],
  ...crud('/stores', 'stores', {
    label: 'Store',
    hydrate: withRefs({ location: ['locations'] }),
    usedBy: [['ledger', (row, id) => row.storeId === id], ...setupUses('stores')]
  }),

  ...crud('/projects', 'projects', { label: 'Project' }),
  [
    'GET',
    '/projects/:id/managers',
    ({ db, params }) => db.get('projects', params.id, 'Project').managers ?? []
  ],
  [
    'GET',
    '/projects/:id/tasks',
    ({ db, params }) => ({ items: db.where('tasks', (row) => row.projectId === params.id) })
  ],
  [
    'POST',
    '/projects/:id/tasks',
    ({ db, params, body }) => db.insert('tasks', { ...body, projectId: params.id })
  ],
  ['GET', '/tasks/me', ({ db }) => ({ items: db.all('tasks') })],
  ...crud('/tasks', 'tasks', { label: 'Task' })
];
