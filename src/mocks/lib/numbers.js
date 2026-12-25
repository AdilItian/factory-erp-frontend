export function num(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((num(value) + Number.EPSILON) * factor) / factor;
}

export function sumBy(rows, pick) {
  return rows.reduce((total, row) => total + num(pick(row)), 0);
}

export function percent(part, whole) {
  return whole > 0 ? round((part / whole) * 100, 1) : 0;
}
