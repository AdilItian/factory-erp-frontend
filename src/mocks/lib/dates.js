const DAY = 86_400_000;

function pad(value) {
  return String(value).padStart(2, '0');
}

/** Local calendar day as YYYY-MM-DD. */
export function dayOf(value) {
  if (typeof value === 'string' && value.length === 10) return value;
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function monthOf(value) {
  return dayOf(value).slice(0, 7);
}

export function addDays(value, days) {
  const date = new Date(`${dayOf(value)}T12:00:00`);
  date.setDate(date.getDate() + days);
  return dayOf(date);
}

export function daysBetween(from, to) {
  const start = new Date(`${dayOf(from)}T12:00:00`);
  const end = new Date(`${dayOf(to)}T12:00:00`);
  return Math.round((end - start) / DAY);
}

export function lastDays(today, count) {
  return Array.from({ length: count }, (_, i) => addDays(today, i - count + 1));
}

export function lastMonths(today, count) {
  const [year, month] = dayOf(today).split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(year, month - count + i, 1);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
  });
}

export function inRange(value, from, to) {
  if (!value) return false;
  const day = dayOf(value);
  return (!from || day >= from) && (!to || day <= to);
}
