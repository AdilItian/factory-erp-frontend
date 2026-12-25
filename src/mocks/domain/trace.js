import { round, sumBy } from '../lib/numbers.js';

/** Follows a batch back to where it came from and forward to who received it. */
export function traceBatch(db, id) {
  const batch = db.get('batches', id, 'Batch');
  const producedBy =
    batch.sourceType === 'WORK_ORDER' ? db.find('workOrders', batch.sourceId) : null;

  const usedIn = db
    .where('workOrders', (row) => row.consumption.some((use) => use.batchId === id))
    .map((order) => ({
      workOrderId: order.id,
      quantity: round(
        sumBy(
          order.consumption.filter((use) => use.batchId === id),
          (use) => use.quantity
        ),
        3
      )
    }));

  const madeFromIt = db.where(
    'batches',
    (row) =>
      row.sourceType === 'WORK_ORDER' && usedIn.some((use) => use.workOrderId === row.sourceId)
  );
  const finished = new Set([id, ...madeFromIt.map((row) => row.id)]);
  const deliveredTo = db.all('deliveries').flatMap((delivery) => {
    const quantity = sumBy(
      delivery.lines.flatMap((line) => line.batches).filter((use) => finished.has(use.batchId)),
      (use) => use.quantity
    );
    return quantity
      ? [
          {
            deliveryId: delivery.id,
            code: delivery.code,
            date: delivery.date,
            customerId: delivery.customerId,
            salesOrderId: delivery.salesOrderId,
            quantity
          }
        ]
      : [];
  });

  return {
    batch,
    madeFrom: producedBy ? producedBy.consumption : [],
    producedByWorkOrderId: producedBy?.id ?? null,
    usedIn,
    finishedBatchIds: madeFromIt.map((row) => row.id),
    deliveredTo,
    balances: db.where('balances', (row) => row.batchId === id)
  };
}
