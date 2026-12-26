import { formatMoneyShort, formatNumber, formatPercent, plural } from '@/lib/format-values';

/** Compared with the same number of days last month, and the hint says so. */
function change(percent, before) {
  if (percent === null || percent === undefined) return { hint: 'No earlier month to compare' };
  const direction = percent >= 0 ? 'up' : 'down';
  return {
    change: `${formatPercent(Math.abs(percent))} ${direction}`,
    hint: `${formatMoneyShort(before)} by this day last month`,
    tone: percent >= 0 ? 'good' : 'bad'
  };
}

const FIGURES = {
  sales: ({ month, trend }) => ({
    label: 'Sales this month',
    value: formatMoneyShort(month.revenue),
    href: '/dashboard/reports/sales-by-product',
    visual: { type: 'columns', values: trend.map((row) => row.revenue) },
    ...change(month.revenueChange, month.revenueBefore)
  }),
  profit: ({ month, trend }) => ({
    label: 'Profit this month',
    value: formatMoneyShort(month.profit),
    href: '/dashboard/reports/profit-by-month',
    visual: { type: 'columns', values: trend.map((row) => row.profit) },
    ...change(month.profitChange, month.profitBefore)
  }),
  openOrders: ({ orders }) => ({
    label: 'Orders in progress',
    value: formatNumber(orders.open),
    hint: `Worth ${formatMoneyShort(orders.openValue)}`,
    href: '/dashboard/tracking'
  }),
  lateOrders: ({ orders }) => ({
    label: 'Late orders',
    value: formatNumber(orders.late),
    hint: `${formatPercent(orders.onTimeRate)} delivered on time`,
    visual: { type: 'gauge', percent: orders.onTimeRate },
    href: '/dashboard/tracking?outlook=LATE,AT_RISK,NOT_PLANNED'
  }),
  owedToYou: ({ money }) => ({
    label: 'Customers owe you',
    value: formatMoneyShort(money.receivable),
    hint: money.overdue ? `${formatMoneyShort(money.overdue)} overdue` : 'Nothing overdue',
    tone: money.overdue ? 'bad' : 'good',
    visual: {
      type: 'ring',
      percent: money.receivable ? (money.overdue / money.receivable) * 100 : 0
    },
    href: '/dashboard/finance/invoices'
  }),
  youOwe: ({ money }) => ({
    label: 'You owe suppliers',
    value: formatMoneyShort(money.payable),
    hint: 'For goods received',
    href: '/dashboard/finance/bills'
  }),
  stockValue: ({ stock }) => ({
    label: 'Stock value',
    value: formatMoneyShort(stock.value),
    hint: 'Materials and finished goods',
    href: '/dashboard/reports/stock-valuation'
  }),
  materials: ({ stock }) => ({
    label: 'Materials to buy',
    value: formatNumber(stock.short + stock.low),
    hint: `${formatNumber(stock.short)} short, ${formatNumber(stock.low)} running low`,
    tone: stock.short ? 'bad' : undefined,
    href: '/dashboard/inventory/planning'
  }),
  jobsRunning: ({ production }) => ({
    label: 'Jobs running',
    value: formatNumber(production.active),
    hint: `${plural(production.waiting, 'job')} waiting to start`,
    href: '/dashboard/production?status=IN_PROGRESS'
  }),
  rejectRate: ({ production }) => ({
    label: 'Rejected pieces',
    value: formatPercent(production.rejectRate),
    hint: 'Last 14 days',
    visual: { type: 'ring', percent: production.rejectRate },
    href: '/dashboard/reports/rejects-by-stage'
  })
};

/** Which figures each role opens the day with, in order. */
const FIGURES_BY_ROLE = {
  owner: ['sales', 'profit', 'openOrders', 'lateOrders', 'owedToYou', 'youOwe'],
  manager: ['openOrders', 'lateOrders', 'jobsRunning', 'rejectRate', 'materials', 'stockValue'],
  store: ['materials', 'stockValue'],
  sales: ['openOrders', 'lateOrders'],
  buyer: ['materials', 'stockValue'],
  accounts: ['owedToYou', 'youOwe', 'sales', 'profit']
};

export function keyFigures(roleId, overview) {
  return FIGURES_BY_ROLE[roleId].map((key) => ({ key, ...FIGURES[key](overview) }));
}
