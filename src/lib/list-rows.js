import { splitChoices } from './choice-list.js';

const RESERVED = new Set(['page', 'limit', 'search', 'nonZeroOnly', 'from', 'to']);
const RANGE = /^(.+)(From|To|Min|Max)$/;

function searchText(value, depth = 0) {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  if (depth > 2) return '';
  return Object.values(value)
    .map((entry) => searchText(entry, depth + 1))
    .join(' ');
}

const pad = (number) => String(number).padStart(2, '0');

/** The local calendar day of a date or timestamp, as yyyy-mm-dd. */
function dayOf(value) {
  const text = String(value ?? '');
  if (text.length <= 10) return text;
  const date = new Date(text);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function inRange(value, bound, limit) {
  if (value == null || value === '') return false;
  if (bound === 'Min') return Number(value) >= Number(limit);
  if (bound === 'Max') return Number(value) <= Number(limit);
  return bound === 'From' ? dayOf(value) >= limit : dayOf(value) <= limit;
}

function matches(row, key, wanted) {
  const [, field, bound] = key in row ? [] : (key.match(RANGE) ?? []);
  if (bound) return inRange(row[field], bound, wanted);
  return splitChoices(String(wanted)).includes(String(row[key] ?? ''));
}

/**
 * Rows that pass the search and every filter, the way the list endpoints pick them.
 * `status=DRAFT,CONFIRMED` matches either one, `dateFrom`/`dateTo` a range of days,
 * `totalMin`/`totalMax` a range of numbers.
 */
export function matchingRows(rows, params = {}) {
  const filters = Object.entries(params).filter(
    ([key, value]) => !RESERVED.has(key) && value != null && value !== ''
  );
  const term = String(params.search ?? '')
    .trim()
    .toLowerCase();

  return rows.filter(
    (row) =>
      filters.every(([key, value]) => matches(row, key, value)) &&
      (!term || searchText(row).toLowerCase().includes(term))
  );
}

/** One page of the matching rows, and how many there are in all. */
export function listRows(rows, params = {}) {
  const found = matchingRows(rows, params);
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Number(params.limit) || found.length);
  const start = (page - 1) * limit;

  return { items: found.slice(start, start + limit), total: found.length, page, limit };
}
