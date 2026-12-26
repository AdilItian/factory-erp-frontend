import { createRequest } from '../domain/material-requests.js';
import { notify } from '../domain/notify.js';
import { purchaseDue } from '../domain/purchasing.js';
import { invoiceDue } from '../domain/sales.js';

const money = (value) => `PKR ${Math.round(value).toLocaleString('en-GB')}`;

/** Leaves something waiting on each desk, so everyone opens the demo with work to do. */
export function addHandovers(db) {
  const waitingJob = db.where(
    'workOrders',
    (row) => ['DRAFT', 'RELEASED'].includes(row.status) && !row.consumption.length
  )[0];
  db.setActor('Ayesha Malik');
  if (waitingJob) createRequest(db, { workOrderId: waitingJob.id });

  db.setActor('Bilal Ahmed');
  createRequest(db, {
    storeId: 'store-raw',
    purpose: 'Samples for a new customer',
    lines: db
      .where('balances', (row) => row.storeId === 'store-raw')
      .toSorted((a, b) => b.quantity - a.quantity)
      .slice(0, 2)
      .map(({ itemId }) => ({ itemId, quantity: 5 }))
  });

  db.setActor('Usman Tariq');
  const bill = db.where('purchaseOrders', (row) => purchaseDue(row) > 0).at(-1);
  if (bill) {
    notify(db, {
      to: { role: 'role-accounts', desk: 'bills' },
      kind: 'PAY_SUPPLIER',
      entity: 'purchaseOrders',
      entityId: bill.id,
      title: `New bill from ${db.find('suppliers', bill.supplierId)?.name}`,
      message: `${money(purchaseDue(bill))} for goods received on ${bill.code}.`
    });
  }

  db.setActor('Sana Javed');
  const invoice = db.where('invoices', (row) => invoiceDue(row) > 0).at(-1);
  if (invoice) {
    notify(db, {
      to: { role: 'role-accounts', desk: 'invoices' },
      kind: 'COLLECT_PAYMENT',
      entity: 'invoices',
      entityId: invoice.id,
      title: `Collect ${money(invoiceDue(invoice))}`,
      message: `${invoice.code} for ${db.find('customers', invoice.customerId)?.name}.`
    });
  }
}
