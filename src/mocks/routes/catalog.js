import { materialPlan } from '../domain/planning.js';
import { activeBom } from '../domain/production.js';
import { listOfAttribute, removeSetupRow, saveSetupRow, setupUses } from '../domain/setup.js';
import { conflict } from '../lib/http-error.js';
import { crud } from './crud.js';
import { attributeSet, item, ref, withRefs } from './hydrate.js';

const hasLine = (row, id) => (row.lines ?? []).some((line) => line.itemId === id);
const MONEY = [
  'purchasePrice',
  'salesPrice',
  'retailPrice',
  'reorderLevel',
  'reorderQty',
  'leadTimeDays',
  'orderMultiple'
];

function itemDetail({ db, params }) {
  const row = db.get('items', params.id, 'Item');
  const plan = materialPlan(db).find((entry) => entry.itemId === row.id) ?? null;
  return {
    ...item(db, row),
    plan,
    recipe: ref(db, 'boms', activeBom(db, row.id)?.id),
    usedIn: db
      .where('boms', (entry) => hasLine(entry, row.id))
      .map((entry) => ({ ...ref(db, 'boms', entry.id), item: ref(db, 'items', entry.itemId) }))
  };
}

const optionsOf = (db, id) => db.get('attributes', id, 'Attribute').options ?? [];

/** An option as a setup row. Sizes and colours are setup lists, so they are changed there. */
const optionRow = ({ code, label }) => ({ ...(code && { code }), ...(label && { name: label }) });

function addOption({ db, params, body }) {
  const list = listOfAttribute(params.id);
  if (list) {
    saveSetupRow(db, list, optionRow({ label: body.code, ...body }));
    return db.get('attributes', params.id);
  }
  const options = [...optionsOf(db, params.id), { id: db.nextId('option'), ...body }];
  return db.update('attributes', params.id, { options });
}

function changeOption({ db, params, body }) {
  const list = listOfAttribute(params.id);
  if (list) {
    saveSetupRow(db, list, optionRow(body), params.optionId);
    return db.get('attributes', params.id);
  }
  const options = optionsOf(db, params.id).map((row) =>
    row.id === params.optionId ? { ...row, ...body } : row
  );
  return db.update('attributes', params.id, { options });
}

function removeOption({ db, params }) {
  const list = listOfAttribute(params.id);
  if (list) {
    removeSetupRow(db, list, params.optionId);
    return db.get('attributes', params.id);
  }
  const options = optionsOf(db, params.id).filter((row) => row.id !== params.optionId);
  return db.update('attributes', params.id, { options });
}

export const catalogRoutes = [
  ['GET', '/items/:id', itemDetail],
  [
    'GET',
    '/items/by-code/:code',
    ({ db, params }) =>
      item(
        db,
        db.where('items', (row) => row.code === params.code)[0] ?? db.get('items', null, 'Item')
      )
  ],
  ...crud('/items', 'items', {
    label: 'Item',
    hydrate: item,
    numeric: MONEY,
    usedBy: [
      ['ledger', (row, id) => row.itemId === id],
      ['boms', (row, id) => row.itemId === id || hasLine(row, id)],
      ['salesOrders', hasLine],
      ['purchaseOrders', hasLine],
      ...setupUses('items')
    ]
  }),
  ...crud('/item-categories', 'itemCategories', {
    label: 'Category',
    hydrate: withRefs({ parent: ['itemCategories'], attributeSet: ['attributeSets'] }),
    usedBy: [
      ['items', (row, id) => row.categoryId === id],
      ['itemCategories', (row, id) => row.parentId === id],
      ...setupUses('itemCategories')
    ]
  }),
  ...crud('/uoms', 'uoms', {
    label: 'Unit',
    usedBy: [['items', (row, id) => row.baseUomId === id]]
  }),
  [
    'POST',
    '/uom-conversions/convert',
    ({ db, body }) => {
      const match = (from, to) =>
        db.where('uomConversions', (row) => row.fromUomId === from && row.toUomId === to)[0];
      const direct = match(body.fromUomId, body.toUomId);
      const reverse = match(body.toUomId, body.fromUomId);
      if (!direct && !reverse) throw conflict('No conversion is set up between these units');
      const factor = direct ? Number(direct.factor) : 1 / Number(reverse.factor);
      return { quantity: Number(body.quantity) * factor, factor };
    }
  ],
  ...crud('/uom-conversions', 'uomConversions', {
    label: 'Conversion',
    numeric: ['factor'],
    hydrate: withRefs({ fromUom: ['uoms'], toUom: ['uoms'] })
  }),

  ['POST', '/attributes/:id/options', addOption],
  ['PATCH', '/attributes/:id/options/:optionId', changeOption],
  ['DELETE', '/attributes/:id/options/:optionId', removeOption],
  ...crud('/attributes', 'attributes', {
    label: 'Attribute',
    hydrate: withRefs({ group: ['attributeGroups'], uom: ['uoms'] }),
    usedBy: [
      ['attributeSets', (row, id) => row.attributes?.some((entry) => entry.attributeId === id)]
    ]
  }),
  ...crud('/attribute-groups', 'attributeGroups', {
    label: 'Group',
    usedBy: [['attributes', (row, id) => row.groupId === id]]
  }),
  [
    'POST',
    '/attribute-sets/:id/attributes',
    ({ db, params, body }) => {
      const set = db.get('attributeSets', params.id, 'Attribute set');
      const others = (set.attributes ?? []).filter((row) => row.attributeId !== body.attributeId);
      return attributeSet(
        db,
        db.update('attributeSets', set.id, { attributes: [...others, body] })
      );
    }
  ],
  [
    'DELETE',
    '/attribute-sets/:id/attributes/:attributeId',
    ({ db, params }) => {
      const set = db.get('attributeSets', params.id, 'Attribute set');
      const attributes = (set.attributes ?? []).filter(
        (row) => row.attributeId !== params.attributeId
      );
      return attributeSet(db, db.update('attributeSets', set.id, { attributes }));
    }
  ],
  ...crud('/attribute-sets', 'attributeSets', {
    label: 'Attribute set',
    hydrate: attributeSet,
    usedBy: [['items', (row, id) => row.attributeSetId === id]]
  })
];
