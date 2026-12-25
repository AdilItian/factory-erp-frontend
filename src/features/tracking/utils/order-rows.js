export const OUTLOOK_OPTIONS = [
  { value: 'ON_TRACK', label: 'On track' },
  { value: 'AT_RISK', label: 'At risk' },
  { value: 'LATE', label: 'Late' },
  { value: 'NOT_PLANNED', label: 'Not planned' },
  { value: 'DELIVERED', label: 'Delivered, last 30 days' }
];

const isWaiting = (use) => use.status === 'ON_ORDER' || use.status === 'NOT_ORDERED';

/** Scheduled orders with the values the filters look at, the closest due date first. */
export function orderRows(orders, { withDelivered }) {
  return orders
    .filter((row) => withDelivered || row.outlook !== 'DELIVERED')
    .map((row) => ({
      ...row,
      customerId: row.order.customerId ?? row.order.customer?.id,
      products: row.order.lines.map((line) => line.item?.name),
      needsMaterials: row.materials.some(isWaiting)
    }))
    .toSorted((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
}
