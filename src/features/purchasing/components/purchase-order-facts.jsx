import { RecordLink } from '@/components/erp/record-link';
import { formatDay, formatMoney } from '@/lib/format-values';

/** The short facts about this record, for its page and its quick view. */
export function purchaseOrderFacts(order) {
  return [
    {
      label: 'Supplier',
      value: (
        <RecordLink entity='suppliers' id={order.supplierId}>
          {order.supplier?.name}
        </RecordLink>
      )
    },
    order.materialRequest && {
      label: 'Bought for',
      value: (
        <RecordLink entity='materialRequests' id={order.materialRequest.id}>
          {order.materialRequest.code}
        </RecordLink>
      )
    },
    { label: 'Ordered on', value: formatDay(order.orderDate) },
    { label: 'Expected', value: formatDay(order.expectedDate), hint: order.location?.name },
    { label: 'Order value', value: formatMoney(order.total) },
    { label: 'Received so far', value: formatMoney(order.receivedValue) },
    {
      label: 'Still to pay',
      value: formatMoney(Math.max(0, order.due)),
      hint: `${formatMoney(order.paidAmount)} paid`
    }
  ];
}
