import { RecordLink } from '@/components/erp/record-link';
import { formatDay, formatMoney } from '@/lib/format-values';

/** The short facts about this record, for its page and its quick view. */
export function invoiceFacts(invoice) {
  return [
    {
      label: 'Customer',
      value: (
        <RecordLink entity='customers' id={invoice.customerId}>
          {invoice.customer?.name}
        </RecordLink>
      )
    },
    {
      label: 'Order',
      value: (
        <RecordLink entity='salesOrders' id={invoice.salesOrderId}>
          {invoice.salesOrder?.code}
        </RecordLink>
      ),
      hint: invoice.delivery?.code
    },
    { label: 'Date', value: formatDay(invoice.date) },
    {
      label: 'Due by',
      value: formatDay(invoice.dueDate),
      tone: invoice.status === 'OVERDUE' ? 'bad' : undefined
    },
    { label: 'Total', value: formatMoney(invoice.total) },
    {
      label: 'Still due',
      value: formatMoney(invoice.due),
      hint: `${formatMoney(invoice.paidAmount)} paid`
    }
  ];
}
