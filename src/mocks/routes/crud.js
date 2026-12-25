import { conflict } from '../lib/http-error.js';
import { listRows } from '../../lib/list-rows.js';
import { num } from '../lib/numbers.js';

const same = (_db, row) => row;

function clean(body, numeric) {
  const values = { ...body };
  for (const key of numeric) {
    if (values[key] !== undefined) values[key] = num(values[key]);
  }
  if (typeof values.code === 'string') values.code = values.code.toUpperCase();
  return values;
}

function assertUniqueCode(db, table, values, id) {
  if (!values.code) return;
  const taken = db.where(table, (row) => row.code === values.code && row.id !== id);
  if (taken.length) throw conflict(`Code ${values.code} is already used`);
}

export function listOf(table, { hydrate = same, newestFirst = false } = {}) {
  return ({ db, query }) => {
    const rows = newestFirst ? db.all(table).reverse() : db.all(table);
    return listRows(
      rows.map((row) => hydrate(db, row)),
      query
    );
  };
}

export function detailOf(table, { hydrate = same, label } = {}) {
  return ({ db, params }) => hydrate(db, db.get(table, params.id, label));
}

/** Refuses to delete a record other records still point to. */
export function removeFrom(table, { label, usedBy = [], allow } = {}) {
  return ({ db, params }) => {
    const row = db.get(table, params.id, label);
    if (allow && !allow(row))
      throw conflict(`Only a draft can be deleted. Cancel this ${label.toLowerCase()} instead.`);
    const user = usedBy.find(
      ([other, test]) => db.where(other, (entry) => test(entry, row.id)).length
    );
    if (user)
      throw conflict(
        `This ${label.toLowerCase()} is in use, so it cannot be deleted. Mark it inactive instead.`
      );
    db.remove(table, row.id);
    return { id: row.id };
  };
}

/** List, read, create, update and delete routes for master data. */
export function crud(root, table, options = {}) {
  const {
    hydrate = same,
    label = 'Record',
    numeric = [],
    codePrefix,
    prepare = (_db, values) => values
  } = options;
  return [
    ['GET', root, listOf(table, options)],
    ['GET', `${root}/:id`, detailOf(table, options)],
    [
      'POST',
      root,
      ({ db, body }) => {
        const values = prepare(db, clean(body, numeric));
        if (!values.code && codePrefix) values.code = `${codePrefix}-${db.all(table).length + 1}`;
        assertUniqueCode(db, table, values);
        return hydrate(db, db.insert(table, { isActive: true, ...values }));
      }
    ],
    [
      'PATCH',
      `${root}/:id`,
      ({ db, params, body }) => {
        const values = prepare(db, clean(body, numeric));
        assertUniqueCode(db, table, values, params.id);
        db.get(table, params.id, label);
        return hydrate(db, db.update(table, params.id, values));
      }
    ],
    ['DELETE', `${root}/:id`, removeFrom(table, options)]
  ];
}
