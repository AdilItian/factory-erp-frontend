'use client';

import { useCustomerField } from '@/hooks/use-filter-fields';
import { choiceField, dateField, dueDateField, moneyField } from '@/lib/filter-fields';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import { StatusBadge } from '@/components/erp/status-badge';
import PageContainer from '@/components/layout/page-container';
import { formatDay, formatMoney } from '@/lib/format-values';
import { useInvoicesListQuery } from '../api/queries';

const STATUS_OPTIONS = [
  { value: 'OVERDUE', label: 'Overdue' },
  { value: 'UNPAID', label: 'Unpaid' },
  { value: 'PARTIALLY_PAID', label: 'Partly paid' },
  { value: 'PAID', label: 'Paid' }
];

const COLUMNS = [
  {
    key: 'code',
    header: 'Invoice',
    render: (row) => (
      <RecordLink entity='invoices' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  {
    key: 'customer',
    header: 'Customer',
    render: (row) => (
      <RecordLink entity='customers' id={row.customerId}>
        {row.customer?.name}
      </RecordLink>
    )
  },
  {
    key: 'order',
    header: 'Order',
    render: (row) => (
      <RecordLink entity='salesOrders' id={row.salesOrderId}>
        {row.salesOrder?.code}
      </RecordLink>
    )
  },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.date) },
  { key: 'dueDate', header: 'Due by', render: (row) => formatDay(row.dueDate) },
  { key: 'total', header: 'Total', align: 'right', render: (row) => formatMoney(row.total) },
  { key: 'due', header: 'Still due', align: 'right', render: (row) => formatMoney(row.due) },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

export default function InvoicesPage() {
  const fields = [
    choiceField('status', 'Invoice status', STATUS_OPTIONS),
    useCustomerField(),
    dueDateField('dueDate', 'Due date'),
    dateField('date', 'Invoice date'),
    moneyField('due', 'Still to pay'),
    moneyField('total', 'Invoice value')
  ];
  return (
    <PageContainer
      pageTitle='Invoices'
      pageDescription='Money customers owe. An invoice is made with every delivery.'
    >
      <RecordList
        entity='invoices'
        fields={fields}
        useRows={useInvoicesListQuery}
        columns={COLUMNS}
        searchPlaceholder='Invoice, customer or order…'
        emptyMessage='No invoices yet.'
      />
    </PageContainer>
  );
}
