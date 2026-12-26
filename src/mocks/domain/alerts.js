import { dayOf, daysBetween } from '../lib/dates.js';
import { materialPlan } from './planning.js';
import { isOpenPurchase } from './purchasing.js';
import { invoiceDue, isLate } from './sales.js';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Things that need somebody's attention today, most urgent first. */
export function listAlerts(db) {
  const today = dayOf(db.now());
  const name = (table, id) => db.find(table, id)?.name ?? '';
  const alerts = [];
  const amount = (row, value) => {
    const unit = db.find('uoms', db.find('items', row.itemId)?.baseUomId)?.code ?? '';
    return `${Math.round(value).toLocaleString('en-GB')} ${unit.toLowerCase()}`.trim();
  };
  const add = (severity, kind, entity, row, title, message) =>
    alerts.push({
      id: `${kind}-${row.id}`,
      severity,
      kind,
      entity,
      entityId: row.id,
      title,
      message
    });

  for (const order of db.where('salesOrders', (row) => isLate(db, row))) {
    add(
      'HIGH',
      'LATE_ORDER',
      'salesOrders',
      order,
      `${order.code} is late`,
      `${name('customers', order.customerId)} was promised it ${plural(daysBetween(order.dueDate, today), 'day')} ago`
    );
  }
  for (const row of materialPlan(db)) {
    if (row.status === 'OK') continue;
    const short = row.status === 'SHORT';
    add(
      short ? 'HIGH' : 'MEDIUM',
      short ? 'SHORTAGE' : 'LOW_STOCK',
      'items',
      row,
      `${name('items', row.itemId)} is ${short ? 'short' : 'running low'}`,
      row.onOrder > 0
        ? `${amount(row, row.onHand)} in stock, ${amount(row, row.onOrder)} on order`
        : `${amount(row, row.onHand)} in stock, nothing on order`
    );
  }
  for (const order of db.where(
    'purchaseOrders',
    (row) => isOpenPurchase(row) && row.expectedDate && row.expectedDate < today
  )) {
    add(
      'MEDIUM',
      'LATE_PURCHASE',
      'purchaseOrders',
      order,
      `${order.code} has not arrived`,
      `${name('suppliers', order.supplierId)} is ${plural(daysBetween(order.expectedDate, today), 'day')} late`
    );
  }
  for (const invoice of db.where('invoices', (row) => invoiceDue(row) > 0 && row.dueDate < today)) {
    add(
      'MEDIUM',
      'OVERDUE_INVOICE',
      'invoices',
      invoice,
      `${invoice.code} is overdue`,
      `${name('customers', invoice.customerId)} should have paid ${plural(daysBetween(invoice.dueDate, today), 'day')} ago`
    );
  }
  return alerts.sort((a, b) => Number(b.severity === 'HIGH') - Number(a.severity === 'HIGH'));
}
