import { RecordLink } from '@/components/erp/record-link';
import { formatDay, formatNumber } from '@/lib/format-values';

/** The short facts about this record, for its page and its quick view. */
export function workOrderFacts(order) {
  const rejected = order.stages.reduce((sum, stage) => sum + stage.rejectedQty, 0);
  return [
    order.request && {
      label: 'Material request',
      value: (
        <RecordLink entity='materialRequests' id={order.request.id}>
          {order.request.code}
        </RecordLink>
      ),
      hint: order.request.store?.name
    },
    {
      label: 'Product',
      value: (
        <RecordLink entity='items' id={order.itemId}>
          {order.item?.name}
        </RecordLink>
      ),
      hint: order.notes
    },
    {
      label: 'For',
      value: order.salesOrder ? (
        <RecordLink entity='salesOrders' id={order.salesOrder.id}>
          {order.salesOrder.code}
        </RecordLink>
      ) : (
        'Stock'
      ),
      hint: order.salesOrder?.customer?.name
    },
    { label: 'To make', value: formatNumber(order.quantity) },
    {
      label: 'Finished',
      value: formatNumber(order.completedQty),
      hint: `${order.progress}% of the work`
    },
    { label: 'Rejected', value: formatNumber(rejected), tone: rejected ? 'bad' : undefined },
    { label: 'Due', value: formatDay(order.dueDate), hint: order.location?.name }
  ];
}
