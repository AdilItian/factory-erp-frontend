import { dayOf, daysBetween, inRange, monthOf } from '../lib/dates.js';
import { notFound } from '../lib/http-error.js';
import { num, percent, round, sumBy } from '../lib/numbers.js';
import { profitOf, salesEntries, topProducts } from './analytics.js';
import { materialPlan } from './planning.js';
import { orderTotal, purchaseDue, receivedValue } from './purchasing.js';
import { invoiceDue, isLate, lineOpen, salesTotal } from './sales.js';
import { trackSalesOrder } from './tracking.js';

function groupBy(rows, keyOf) {
  const groups = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return [...groups];
}

const itemName = (db, id) => db.find('items', id)?.name ?? 'Unknown item';
const unitOf = (db, id) => db.find('uoms', db.find('items', id)?.baseUomId)?.symbol ?? '';

const invoicesIn = (db, { from, to }) => db.where('invoices', (row) => inRange(row.date, from, to));
const logsIn = (db, { from, to }) =>
  db.where('productionLogs', (row) => inRange(row.day, from, to));

/** Each report returns plain rows. Titles, columns and charts are defined in the UI. */
const REPORTS = {
  'profit-by-month': (db, range) =>
    groupBy(
      salesEntries(db).filter((row) => inRange(row.date, range.from, range.to)),
      (row) => monthOf(row.date)
    )
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, rows]) => ({ id: month, month, ...profitOf(rows) })),

  'sales-by-product': (db, range) =>
    topProducts(db, range.from, range.to, Infinity).map((row) => ({
      id: row.itemId,
      product: itemName(db, row.itemId),
      ...row
    })),

  'sales-by-customer': (db, range) =>
    groupBy(invoicesIn(db, range), (row) => row.customerId)
      .map(([id, rows]) => ({
        id,
        customer: db.find('customers', id)?.name ?? 'Unknown customer',
        invoices: rows.length,
        ...profitOf(rows),
        due: round(sumBy(rows, invoiceDue))
      }))
      .sort((a, b) => b.revenue - a.revenue),

  'order-status': (db, range) =>
    db
      .where('salesOrders', (row) => inRange(row.orderDate, range.from, range.to))
      .map((order) => ({
        id: order.id,
        code: order.code,
        customer: db.find('customers', order.customerId)?.name ?? '',
        orderDate: order.orderDate,
        dueDate: order.dueDate,
        status: order.status,
        ordered: sumBy(order.lines, (row) => row.quantity),
        delivered: sumBy(order.lines, (row) => row.deliveredQty),
        value: salesTotal(order),
        progress:
          order.status === 'DRAFT' || order.status === 'CANCELLED'
            ? 0
            : trackSalesOrder(db, order).progress
      })),

  'late-orders': (db) =>
    db
      .where('salesOrders', (row) => isLate(db, row))
      .map((order) => {
        const tracking = trackSalesOrder(db, order);
        return {
          id: order.id,
          code: order.code,
          customer: db.find('customers', order.customerId)?.name ?? '',
          dueDate: order.dueDate,
          daysLate: daysBetween(order.dueDate, db.now()),
          pending: sumBy(order.lines, lineOpen),
          step: tracking.currentStep,
          progress: tracking.progress
        };
      })
      .sort((a, b) => b.daysLate - a.daysLate),

  'production-output': (db, range) => {
    const last = new Map(db.all('workOrders').map((row) => [row.id, row.stages.at(-1)?.id]));
    return groupBy(logsIn(db, range), (row) => row.itemId)
      .map(([id, rows]) => {
        const finished = sumBy(
          rows.filter((row) => last.get(row.workOrderId) === row.stageId),
          (row) => row.goodQty
        );
        const rejected = sumBy(rows, (row) => row.rejectedQty);
        return {
          id,
          product: itemName(db, id),
          finished,
          rejected,
          rejectRate: percent(rejected, finished + rejected)
        };
      })
      .sort((a, b) => b.finished - a.finished);
  },

  'rejects-by-stage': (db, range) =>
    groupBy(logsIn(db, range), (row) => row.workCenterId).map(([id, rows]) => {
      const good = sumBy(rows, (row) => row.goodQty);
      const rejected = sumBy(rows, (row) => row.rejectedQty);
      return {
        id,
        station: db.find('workCenters', id)?.name ?? 'Removed station',
        good,
        rejected,
        rejectRate: percent(rejected, good + rejected)
      };
    }),

  'material-usage': (db, range) =>
    groupBy(
      db.where(
        'ledger',
        (row) => row.movementType === 'PRODUCTION_ISSUE' && inRange(row.at, range.from, range.to)
      ),
      (row) => row.itemId
    )
      .map(([id, rows]) => ({
        id,
        material: itemName(db, id),
        quantity: round(-sumBy(rows, (row) => row.quantity)),
        unit: unitOf(db, id),
        cost: round(-sumBy(rows, (row) => row.value))
      }))
      .sort((a, b) => b.cost - a.cost),

  'item-codes': (db) =>
    db
      .all('items')
      .map((row) => ({
        id: row.id,
        code: row.code,
        item: row.name,
        type: row.type,
        category: db.find('itemCategories', row.categoryId)?.name ?? '',
        uom: db.find('uoms', row.baseUomId)?.name ?? '',
        barcode: row.barcode ?? '',
        purchasePrice: num(row.purchasePrice) || null,
        salesPrice: num(row.salesPrice) || null,
        retailPrice: num(row.retailPrice) || null,
        status: row.isActive === false ? 'INACTIVE' : 'ACTIVE'
      }))
      .sort((a, b) => a.code.localeCompare(b.code)),

  'stock-valuation': (db) =>
    groupBy(db.all('balances'), (row) => row.itemId)
      .map(([id, rows]) => ({
        id,
        code: db.find('items', id)?.code ?? '',
        item: itemName(db, id),
        type: db.find('items', id)?.type ?? '',
        quantity: round(sumBy(rows, (row) => row.quantity)),
        unit: unitOf(db, id),
        value: round(
          sumBy(rows, (row) => row.quantity * num(db.find('batches', row.batchId)?.unitCost))
        )
      }))
      .sort((a, b) => b.value - a.value),

  'reorder-list': (db) =>
    materialPlan(db)
      .filter((row) => row.status !== 'OK' || row.suggestedQty > 0)
      .map((row) => ({
        ...row,
        material: itemName(db, row.itemId),
        unit: unitOf(db, row.itemId),
        supplier: db.find('suppliers', row.supplierId)?.name ?? 'Not set'
      })),

  'purchases-by-supplier': (db, range) =>
    groupBy(
      db.where(
        'purchaseOrders',
        (row) =>
          !['DRAFT', 'CANCELLED'].includes(row.status) &&
          inRange(row.orderDate, range.from, range.to)
      ),
      (row) => row.supplierId
    )
      .map(([id, rows]) => {
        const received = rows.filter((row) => row.receivedAt && row.expectedDate);
        return {
          id,
          supplier: db.find('suppliers', id)?.name ?? 'Unknown supplier',
          orders: rows.length,
          ordered: round(sumBy(rows, orderTotal)),
          received: round(sumBy(rows, receivedValue)),
          due: round(sumBy(rows, purchaseDue)),
          onTime: percent(
            received.filter((row) => dayOf(row.receivedAt) <= row.expectedDate).length,
            received.length
          )
        };
      })
      .sort((a, b) => b.ordered - a.ordered),

  receivables: (db) =>
    db
      .where('invoices', (row) => invoiceDue(row) > 0)
      .map((row) => ({
        id: row.id,
        code: row.code,
        customer: db.find('customers', row.customerId)?.name ?? '',
        date: row.date,
        dueDate: row.dueDate,
        total: row.total,
        due: invoiceDue(row),
        daysOverdue: Math.max(0, daysBetween(row.dueDate, db.now()))
      }))
      .sort((a, b) => b.daysOverdue - a.daysOverdue),

  payables: (db) =>
    db
      .where('purchaseOrders', (row) => purchaseDue(row) > 0)
      .map((row) => ({
        id: row.id,
        code: row.code,
        supplier: db.find('suppliers', row.supplierId)?.name ?? '',
        date: row.orderDate,
        received: receivedValue(row),
        paid: row.paidAmount,
        due: purchaseDue(row)
      }))
      .sort((a, b) => b.due - a.due)
};

export const REPORT_KEYS = Object.keys(REPORTS);

export function runReport(db, key, range = {}) {
  const build = Object.hasOwn(REPORTS, key) ? REPORTS[key] : null;
  if (!build) throw notFound('Report');
  return { key, from: range.from ?? null, to: range.to ?? null, rows: build(db, range) };
}
