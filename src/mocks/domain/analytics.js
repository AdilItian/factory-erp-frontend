import { dayOf, inRange, lastDays, lastMonths, monthOf } from '../lib/dates.js';
import { num, percent, round, sumBy } from '../lib/numbers.js';
import { listAlerts } from './alerts.js';
import { materialPlan } from './planning.js';
import { purchaseDue } from './purchasing.js';
import { invoiceDue, isLate, isOpenSale, salesTotal } from './sales.js';
import { stockValue } from './stock.js';
import { productionBoard, trackSalesOrder } from './tracking.js';

/** Factory invoices and outlet sales in one shape, refunds as negatives. */
export function salesEntries(db) {
  const invoices = db.all('invoices').map((row) => ({
    date: row.date,
    channel: 'ORDERS',
    total: row.total,
    cost: row.cost
  }));
  const pos = db
    .where('posSales', (row) => row.status === 'COMPLETED')
    .map((row) => ({
      date: dayOf(row.soldAt),
      channel: 'OUTLET',
      total: row.total,
      cost: row.cost
    }));
  const refunds = db
    .where('posReturns', (row) => row.status === 'REFUNDED')
    .map((row) => {
      const sale = db.find('posSales', row.saleId);
      const units = sumBy(sale?.lines ?? [], (line) => line.quantity);
      const returned = sumBy(row.lines, (line) => line.quantity);
      return {
        date: dayOf(row.returnedAt),
        channel: 'OUTLET',
        total: -row.refundTotal,
        cost: units ? -(sale.cost / units) * returned : 0
      };
    });
  return [...invoices, ...pos, ...refunds];
}

export function profitOf(entries) {
  const revenue = round(sumBy(entries, (row) => row.total));
  const cost = round(sumBy(entries, (row) => row.cost));
  const profit = round(revenue - cost);
  return { revenue, cost, profit, margin: percent(profit, revenue) };
}

export function monthlyTrend(db, months) {
  const entries = salesEntries(db);
  return lastMonths(db.now(), months).map((month) => ({
    month,
    ...profitOf(entries.filter((row) => monthOf(row.date) === month))
  }));
}

/** Same number of days this month and last month, so the comparison is fair. */
function monthToDate(db) {
  const today = dayOf(db.now());
  const [previous, current] = lastMonths(today, 2);
  const day = today.slice(8);
  const entries = salesEntries(db);
  const now = profitOf(entries.filter((row) => inRange(row.date, `${current}-01`, today)));
  const before = profitOf(
    entries.filter((row) => inRange(row.date, `${previous}-01`, `${previous}-${day}`))
  );
  const change = (a, b) => (b > 0 ? round(((a - b) / b) * 100, 1) : null);
  return {
    ...now,
    revenueBefore: before.revenue,
    profitBefore: before.profit,
    revenueChange: change(now.revenue, before.revenue),
    profitChange: change(now.profit, before.profit)
  };
}

const STEP_ORDER = [
  'Confirmed',
  'Materials ready',
  'In production',
  'Quality check',
  'Packed',
  'Delivered'
];

/** Every step of the factory line with the open orders standing at it, most urgent first. */
function orderStages(db, open) {
  const rows = open.map((order) => ({
    id: order.id,
    code: order.code,
    dueDate: order.dueDate,
    isLate: order.dueDate < dayOf(db.now()),
    customer: db.find('customers', order.customerId)?.name,
    step: trackSalesOrder(db, order).currentStep
  }));
  const byDueDate = rows.toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
  return STEP_ORDER.map((label) => ({
    label,
    orders: byDueDate.filter((row) => row.step === label)
  }));
}

function valueByStoreType(db) {
  const types = [...new Set(db.all('stores').map((row) => row.type))];
  return types
    .map((type) => ({
      type,
      value: stockValue(db, (row) => db.find('stores', row.storeId)?.type === type)
    }))
    .filter((row) => row.value > 0);
}

export function topProducts(db, from, to, limit = 5) {
  const totals = new Map();
  const add = (itemId, quantity, revenue, cost) => {
    const row = totals.get(itemId) ?? { itemId, quantity: 0, revenue: 0, cost: 0 };
    row.quantity += quantity;
    row.revenue += revenue;
    row.cost += cost;
    totals.set(itemId, row);
  };
  for (const delivery of db.where('deliveries', (row) => inRange(row.date, from, to))) {
    for (const line of delivery.lines) {
      add(line.itemId, line.quantity, line.quantity * line.unitPrice, line.cost);
    }
  }
  for (const sale of db.where(
    'posSales',
    (row) => row.status === 'COMPLETED' && inRange(row.soldAt, from, to)
  )) {
    const units = sumBy(sale.lines, (row) => row.quantity);
    for (const line of sale.lines) {
      const part = sale.subtotal ? line.lineTotal / sale.subtotal : 0;
      add(line.itemId, line.quantity, part * sale.total, (sale.cost / units) * line.quantity);
    }
  }
  return [...totals.values()]
    .map((row) => ({
      ...row,
      revenue: round(row.revenue),
      cost: round(row.cost),
      profit: round(row.revenue - row.cost),
      margin: percent(row.revenue - row.cost, row.revenue)
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

export function dailyOutput(db, days) {
  const lastStage = new Map(db.all('workOrders').map((row) => [row.id, row.stages.at(-1)?.id]));
  const logs = db.all('productionLogs');
  return days.map((day) => {
    const rows = logs.filter((row) => row.day === day);
    return {
      day,
      finished: sumBy(
        rows.filter((row) => lastStage.get(row.workOrderId) === row.stageId),
        (row) => row.goodQty
      ),
      rejected: sumBy(rows, (row) => row.rejectedQty)
    };
  });
}

export function overview(db) {
  const open = db.where('salesOrders', isOpenSale);
  const late = open.filter((row) => isLate(db, row));
  const plan = materialPlan(db);
  const today = dayOf(db.now());
  const days = lastDays(today, 14);
  const recentLogs = db.where('productionLogs', (row) => row.day >= days[0]);
  const good = sumBy(recentLogs, (row) => row.goodQty);
  const rejected = sumBy(recentLogs, (row) => row.rejectedQty);
  const unpaid = db.where('invoices', (row) => invoiceDue(row) > 0);
  const delivered = db.where('salesOrders', (row) => row.deliveredAt && row.dueDate);

  return {
    month: monthToDate(db),
    orders: {
      open: open.length,
      openValue: round(sumBy(open, (order) => salesTotal(order))),
      late: late.length,
      onTimeRate: percent(
        delivered.filter((row) => dayOf(row.deliveredAt) <= row.dueDate).length,
        delivered.length
      )
    },
    stock: {
      value: stockValue(db),
      low: plan.filter((row) => row.status === 'LOW').length,
      short: plan.filter((row) => row.status === 'SHORT').length,
      byType: valueByStoreType(db)
    },
    money: {
      receivable: round(sumBy(unpaid, invoiceDue)),
      overdue: round(
        sumBy(
          unpaid.filter((row) => row.dueDate < today),
          invoiceDue
        )
      ),
      payable: round(sumBy(db.all('purchaseOrders'), (row) => Math.max(0, purchaseDue(row))))
    },
    production: {
      active: db.where('workOrders', (row) => row.status === 'IN_PROGRESS').length,
      waiting: db.where('workOrders', (row) => ['DRAFT', 'RELEASED'].includes(row.status)).length,
      rejectRate: percent(rejected, good + rejected),
      daily: dailyOutput(db, days),
      stations: productionBoard(db).map(({ jobs, ...row }) => ({ ...row, jobs: jobs.length }))
    },
    trend: monthlyTrend(db, 6),
    orderStages: orderStages(db, open),
    topProducts: topProducts(db, lastDays(today, 90)[0], today),
    alerts: listAlerts(db).slice(0, 6),
    alertCount: num(listAlerts(db).length)
  };
}
