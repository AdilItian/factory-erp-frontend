export const BATCH_SOURCE_OPTIONS = [
  { value: 'PURCHASE_ORDER', label: 'Bought from suppliers' },
  { value: 'WORK_ORDER', label: 'Made in the factory' }
];

/** The kind of record a batch came from, for linking back to it. */
export const BATCH_ENTITIES = {
  PURCHASE_ORDER: 'purchaseOrders',
  WORK_ORDER: 'workOrders'
};
