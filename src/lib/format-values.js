const LOCALE = 'en-GB';
const CURRENCY = 'PKR';

const whole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const precise = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

const isMissing = (value) =>
  value === undefined || value === null || value === '' || Number.isNaN(Number(value));

export function formatNumber(value) {
  return isMissing(value) ? '—' : precise.format(value);
}

/** Full amount for tables and documents: PKR 1,250,000 */
export function formatMoney(value) {
  if (isMissing(value)) return '—';
  const sign = Number(value) < 0 ? '-' : '';
  return `${sign}${CURRENCY} ${whole.format(Math.abs(value))}`;
}

/** Unit prices keep their paisa: PKR 361.01 */
export function formatUnitPrice(value) {
  return isMissing(value) ? '—' : `${CURRENCY} ${precise.format(value)}`;
}

/** Short amount for headline figures and chart axes: PKR 1.3M */
export function formatMoneyShort(value) {
  if (isMissing(value)) return '—';
  const sign = Number(value) < 0 ? '-' : '';
  return `${sign}${CURRENCY} ${compact.format(Math.abs(value))}`;
}

export function formatPercent(value) {
  return isMissing(value) ? '—' : `${precise.format(value)}%`;
}

/** 135.2 KG, 500 PCS */
export function formatQuantity(value, unit) {
  const code = typeof unit === 'object' ? unit?.code : unit;
  return [formatNumber(value), code?.toLowerCase()].filter(Boolean).join(' ');
}

const toDate = (value) =>
  new Date(typeof value === 'string' && value.length === 10 ? `${value}T12:00:00` : value);

export function formatDay(value) {
  if (!value) return '—';
  return toDate(value).toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatShortDay(value) {
  if (!value) return '—';
  return toDate(value).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
}

export function formatTime(value) {
  if (!value) return '—';
  return toDate(value).toLocaleString(LOCALE, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/** 2026-12 becomes Dec 2026 */
export function formatMonth(value) {
  if (!value) return '—';
  return toDate(`${value}-01`).toLocaleDateString(LOCALE, { month: 'short', year: 'numeric' });
}

export function plural(count, one, many = `${one}s`) {
  return `${formatNumber(count)} ${Number(count) === 1 ? one : many}`;
}

/** "3 days left", "Due today", "2 days late" */
export function formatDaysLeft(days) {
  if (isMissing(days)) return 'No due date';
  if (days === 0) return 'Due today';
  return days > 0 ? `${plural(days, 'day')} left` : `${plural(-days, 'day')} late`;
}
