import {
  completeReturn,
  createReturn,
  createSale,
  sellableItems,
  setReturnLines,
  updateReturn,
  voidSale
} from '../domain/pos.js';
import { onHand, storeOfType } from '../domain/stock.js';
import { detailOf, listOf, removeFrom } from './crud.js';
import { itemRef, withRefs } from './hydrate.js';

const receipt = withRefs({ location: ['locations'] });
const options = { hydrate: receipt, newestFirst: true };

function catalog({ db, query }) {
  const store = query.locationId ? storeOfType(db, 'OUTLET_FLOOR', query.locationId) : null;
  return sellableItems(db).map((row) => ({
    ...itemRef(db, row.id),
    retailPrice: row.retailPrice,
    available: store ? onHand(db, row.id, { storeId: store.id }) : null
  }));
}

export const posRoutes = [
  [
    'GET',
    '/pos/outlets',
    ({ db }) => db.where('locations', (row) => row.type === 'OUTLET' && row.isActive !== false)
  ],
  ['GET', '/pos/catalog', catalog],
  ['GET', '/pos/sales', listOf('posSales', options)],
  ['GET', '/pos/sales/:id', detailOf('posSales', { ...options, label: 'Sale' })],
  ['POST', '/pos/sales', ({ db, body }) => receipt(db, createSale(db, body))],
  ['POST', '/pos/sales/:id/void', ({ db, params }) => receipt(db, voidSale(db, params.id))],
  ['GET', '/pos/returns', listOf('posReturns', options)],
  ['GET', '/pos/returns/:id', detailOf('posReturns', { ...options, label: 'Return' })],
  ['POST', '/pos/returns', ({ db, body }) => receipt(db, createReturn(db, body))],
  [
    'PATCH',
    '/pos/returns/:id',
    ({ db, params, body }) => receipt(db, updateReturn(db, params.id, body))
  ],
  [
    'DELETE',
    '/pos/returns/:id',
    removeFrom('posReturns', { label: 'Return', allow: (row) => row.status === 'DRAFT' })
  ],
  [
    'POST',
    '/pos/returns/:id/lines',
    ({ db, params, body }) =>
      receipt(
        db,
        setReturnLines(db, params.id, (lines, build) => [...lines, build(body)])
      )
  ],
  [
    'DELETE',
    '/pos/returns/:id/lines/:lineId',
    ({ db, params }) =>
      receipt(
        db,
        setReturnLines(db, params.id, (lines) => lines.filter((row) => row.id !== params.lineId))
      )
  ],
  [
    'POST',
    '/pos/returns/:id/refund',
    ({ db, params }) => receipt(db, completeReturn(db, params.id))
  ]
];
