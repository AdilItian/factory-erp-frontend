import { RecordLink } from '@/components/erp/record-link';
import { formatDay, formatDaysLeft, formatMoney } from '@/lib/format-values';

const FINISHED = ['DELIVERED', 'CLOSED', 'CANCELLED'];

/** The short facts about this record, for its page and its quick view. */
export function salesOrderFacts(order) {
  const isRunning = !FINISHED.includes(order.status);
  return [
    {
      label: 'Customer',
      value: (
        <RecordLink entity='customers' id={order.customerId}>
          {order.customer?.name}
        </RecordLink>
      )
    },
    { label: 'Ordered on', value: formatDay(order.orderDate) },
    {
      label: 'Due',
      value: formatDay(order.dueDate),
      hint: isRunning ? formatDaysLeft(order.daysLeft) : null,
      tone: order.isLate ? 'bad' : undefined
    },
    { label: 'Order value', value: formatMoney(order.total) },
    { label: 'Progress', value: `${order.progress}%`, hint: isRunning ? order.currentStep : null },
    { label: 'Made at', value: order.location?.name ?? '—' }
  ];
}
