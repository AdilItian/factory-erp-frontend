'use client';

import { choiceField, dateField, moneyField } from '@/lib/filter-fields';
import { PAYMENT_METHODS } from '@/components/erp/payment-sheet';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { formatEnumLabel } from '@/lib/entity';
import { formatDay, formatMoney } from '@/lib/format-values';
import { cn } from '@/lib/utils';
import { usePaymentsListQuery } from '../api/queries';

const DIRECTION_OPTIONS = [
  { value: 'IN', label: 'Money in' },
  { value: 'OUT', label: 'Money out' }
];

const COLUMNS = [
  { key: 'code', header: 'Payment', className: 'font-medium' },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.date) },
  {
    key: 'party',
    header: 'Who',
    render: (row) => (
      <RecordLink entity={row.direction === 'IN' ? 'customers' : 'suppliers'} id={row.partyId}>
        {row.party?.name}
      </RecordLink>
    )
  },
  {
    key: 'document',
    header: 'For',
    render: (row) => (
      <RecordLink
        entity={row.direction === 'IN' ? 'invoices' : 'purchaseOrders'}
        id={row.document?.id}
      >
        {row.document?.code}
      </RecordLink>
    )
  },
  {
    key: 'method',
    header: 'Paid by',
    render: (row) =>
      PAYMENT_METHODS.find((method) => method.value === row.method)?.label ??
      formatEnumLabel(row.method)
  },
  { key: 'reference', header: 'Reference', render: (row) => row.reference || '—' },
  {
    key: 'direction',
    header: 'Direction',
    render: (row) => (row.direction === 'IN' ? 'In' : 'Out')
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    render: (row) => (
      <span className={cn('font-medium', row.direction === 'IN' && 'text-success')}>
        {row.direction === 'IN' ? '+' : '-'}
        {formatMoney(row.amount)}
      </span>
    )
  }
];

export default function PaymentsPage() {
  const fields = [
    choiceField('direction', 'Money in or out', DIRECTION_OPTIONS),
    choiceField('method', 'Paid by', PAYMENT_METHODS),
    dateField('date', 'Payment date'),
    moneyField('amount', 'Amount')
  ];
  return (
    <PageContainer
      pageTitle='Payments'
      pageDescription='Money received from customers and paid to suppliers, newest first.'
    >
      <RecordList
        fields={fields}
        useRows={usePaymentsListQuery}
        columns={COLUMNS}
        searchPlaceholder='Payment, name, order or reference…'
        emptyMessage='No payments yet.'
      />
    </PageContainer>
  );
}
