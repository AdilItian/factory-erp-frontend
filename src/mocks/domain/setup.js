import { linkedName } from '../../features/setup/constants/lists/field-types.js';
import { SETUP_LISTS, findSetupList } from '../../features/setup/constants/setup-lists.js';
import { conflict, invalid } from '../lib/http-error.js';
import { num } from '../lib/numbers.js';

/** Item attributes whose choices are a setup list, so both screens show the same ones. */
const ATTRIBUTE_LISTS = { 'attr-size': 'sizes', 'attr-colour': 'colours' };

const isLink = ({ type }) => type === 'link' || type === 'links';
const isNumber = ({ type }) => type === 'number' || type === 'percent';
const isEmpty = (value) => value == null || value === '' || value.length === 0;
const linkIds = (field, row) => [row[field.name] ?? []].flat();

/** Short form of a linked record. */
function short(db, table, id) {
  const row = db.find(table, id);
  return row ? { id: row.id, code: row.code, name: row.name } : null;
}

/** A row with the records it links to. */
export const setupRow = (list) => (db, row) => ({
  ...row,
  ...Object.fromEntries(
    list.fields.filter(isLink).map((field) => {
      const found = linkIds(field, row)
        .map((id) => short(db, field.to, id))
        .filter(Boolean);
      return [linkedName(field.name), field.type === 'links' ? found : (found[0] ?? null)];
    })
  )
});

/** Setup lists that point to a table, in the shape `crud` wants for `usedBy`. */
export const setupUses = (table) =>
  SETUP_LISTS.flatMap((list) =>
    list.fields
      .filter((field) => isLink(field) && field.to === table)
      .map((field) => [list.key, (row, id) => linkIds(field, row).includes(id)])
  );

function checkNumber(field, value) {
  if (!Number.isFinite(value) || value < 0) throw invalid(`${field.label} must be a number`);
  if (field.above != null && value <= field.above) {
    throw invalid(`${field.label} must be more than ${field.above}`);
  }
  if (field.whole && !Number.isInteger(value)) {
    throw invalid(`${field.label} must be a whole number`);
  }
  if (field.type === 'percent' && value > 100) {
    throw invalid(`${field.label} cannot be more than 100%`);
  }
}

function checkField(db, field, row) {
  const value = row[field.name];
  if (isEmpty(value)) {
    if (field.required) throw invalid(`${field.label} is needed`);
    return;
  }
  if (isLink(field) && linkIds(field, row).some((id) => !db.find(field.to, id))) {
    throw invalid(`${field.label} no longer exists. Choose another one.`);
  }
  if (isNumber(field)) checkNumber(field, value);
  if (field.notBefore && row[field.notBefore] > value) {
    throw invalid(`${field.label} cannot be before the start`);
  }
}

function codeFor(db, list, name) {
  const base =
    name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .slice(0, 16)
      .replace(/^-|-$/g, '') || 'NEW';
  const taken = new Set(db.all(list.key).map((row) => row.code));
  let code = base;
  for (let next = 2; taken.has(code); next += 1) code = `${base}-${next}`;
  return code;
}

const withArticle = (word) => `${/^[aeio]/.test(word) ? 'an' : 'a'} ${word}`;
const sameText = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

function checkRepeats(db, list, row, id) {
  const others = db.where(list.key, (entry) => entry.id !== id);
  const sameIn = (keys) => (entry) =>
    keys.every((key) => (entry[key] ?? null) === (row[key] ?? null));

  if (list.hasName) {
    if (others.some((entry) => entry.code === row.code)) {
      throw conflict(`Code ${row.code} is already used`);
    }
    const inSamePlace = sameIn(list.hint ? [list.hint] : []);
    if (others.some((entry) => sameText(entry.name, row.name) && inSamePlace(entry))) {
      throw conflict(`There is already ${withArticle(list.one)} called ${row.name}`);
    }
  }
  if (list.unique && others.some(sameIn(list.unique))) {
    throw conflict(`There is already ${withArticle(list.one)} for this choice`);
  }
  for (const field of list.fields.filter((entry) => entry.oneOwner)) {
    const mine = linkIds(field, row);
    for (const other of others) {
      const shared = linkIds(field, other).find((entry) => mine.includes(entry));
      if (shared) throw conflict(`${short(db, field.to, shared).name} is already in ${other.name}`);
    }
  }
}

/** PKR is what every amount is counted in, so it stays as it is. */
function checkMainCurrency(row) {
  if (row.isBase && (row.rate !== 1 || row.isActive === false)) {
    throw conflict('Everything is counted in this currency, so it stays active with a worth of 1');
  }
}

/** Rewrites the choices of a size or colour attribute from its setup list. */
function followList(db, list) {
  const attributeId = Object.keys(ATTRIBUTE_LISTS).find((id) => ATTRIBUTE_LISTS[id] === list.key);
  if (!attributeId || !db.find('attributes', attributeId)) return;
  const options = sorted(list.key, db.all(list.key)).map((row) => ({
    id: row.id,
    code: row.code,
    value: row.code,
    label: row.name,
    isActive: row.isActive !== false
  }));
  db.update('attributes', attributeId, { options });
}

/** Checks and stores a row of a setup list. Without `id` it is a new one. */
export function saveSetupRow(db, list, body, id = null) {
  const row = { isActive: true, ...(id ? db.get(list.key, id, list.title) : {}), ...body };
  for (const { name } of list.fields.filter(isNumber)) {
    if (!isEmpty(row[name])) row[name] = Number(row[name]);
  }
  if (list.hasName) {
    row.name = String(row.name ?? '').trim();
    if (!row.name) throw invalid('Name is needed');
    row.code = String(row.code ?? '')
      .trim()
      .toUpperCase();
    row.code ||= codeFor(db, list, row.name);
  }
  for (const field of list.fields) checkField(db, field, row);
  checkRepeats(db, list, row, id);
  checkMainCurrency(row);

  const saved = id ? db.update(list.key, id, row) : db.insert(list.key, row);
  followList(db, list);
  return setupRow(list)(db, saved);
}

export function removeSetupRow(db, list, id) {
  const row = db.get(list.key, id, list.title);
  if (row.isBase) throw conflict('Everything is counted in this currency, so it cannot be deleted');
  const inUse = setupUses(list.key).some(
    ([table, test]) => db.where(table, (entry) => test(entry, id)).length
  );
  if (inUse) {
    throw conflict(
      `This ${list.one} is in use, so it cannot be deleted. Mark it inactive instead.`
    );
  }
  db.remove(list.key, id);
  followList(db, list);
  return { id };
}

/** The setup list behind an attribute's choices, if there is one. */
export const listOfAttribute = (attributeId) => findSetupList(ATTRIBUTE_LISTS[attributeId]);

function sorted(table, rows) {
  if (table !== 'sizes') return rows;
  const place = (row) => num(row.sortOrder) || Infinity;
  return rows.toSorted((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
}

/** What drop-downs offer: the active rows of each table asked for. */
export function setupOptions(db, tables) {
  return Object.fromEntries(
    tables.map((table) => {
      const list = findSetupList(table);
      const parent = list?.fields.find((field) => field.name === list.hint);
      const rows = db.where(table, (row) => row.isActive !== false);
      return [
        table,
        sorted(table, rows).map((row) => ({
          ...short(db, table, row.id),
          hint: parent ? (short(db, parent.to, row[parent.name])?.name ?? null) : null
        }))
      ];
    })
  );
}

const MOST_SERIALS = 500;

export const serialRun = (db, row) => ({ ...row, item: short(db, 'items', row.itemId) });

/** Reserves the next numbers for an item, so no two pieces ever share one. */
export function createSerialRun(db, { itemId, quantity }) {
  const item = db.get('items', itemId, 'Item');
  const count = Number(quantity);
  if (!Number.isInteger(count) || count < 1 || count > MOST_SERIALS) {
    throw invalid(`Enter a whole number from 1 to ${MOST_SERIALS}`);
  }
  const earlier = db.where('serialRuns', (row) => row.itemId === itemId);
  const last = Math.max(0, ...earlier.map((row) => row.to));
  const run = db.insert('serialRuns', {
    itemId,
    prefix: item.code,
    from: last + 1,
    to: last + count,
    quantity: count,
    createdBy: db.actor()
  });
  return serialRun(db, run);
}
