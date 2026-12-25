'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { Panel } from '@/components/erp/panel';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { useInvoicesListQuery } from '@/features/finance/api/queries';
import { sumBy } from '@/lib/collections';
import { formatDay, formatMoney, plural } from '@/lib/format-values';
import { useCustomerQuery, useSalesOrdersListQuery } from '../api/queries';
import { CustomerFormSheet } from './customer-form-sheet';

const ORDER_COLUMNS = [
  {
    key: 'code',
    header: 'Order',
    render: (row) => (
      <RecordLink entity='salesOrders' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'orderDate', header: 'Ordered', render: (row) => formatDay(row.orderDate) },
  { key: 'dueDate', header: 'Due', render: (row) => formatDay(row.dueDate) },
  { key: 'total', header: 'Value', align: 'right', render: (row) => formatMoney(row.total) },
  { key: 'progress', header: 'Progress', render: (row) => <ProgressMeter value={row.progress} /> },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

const INVOICE_COLUMNS = [
  {
    key: 'code',
    header: 'Invoice',
    render: (row) => (
      <RecordLink entity='invoices' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'dueDate', header: 'Due by', render: (row) => formatDay(row.dueDate) },
  { key: 'total', header: 'Total', align: 'right', render: (row) => formatMoney(row.total) },
  { key: 'due', header: 'Still due', align: 'right', render: (row) => formatMoney(row.due) },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

export default function CustomerDetailPage({ id }) {
  const query = useCustomerQuery(id);
  const { data: orders } = useSalesOrdersListQuery({ customerId: id, limit: 100 });
  const { data: invoices } = useInvoicesListQuery({ customerId: id, limit: 100 });
  const orderRows = orders?.items ?? [];
  const invoiceRows = invoices?.items ?? [];

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/sales/customers'
      backLabel='All customers'
      facts={(customer) => [
        { label: 'Contact', value: customer.contactName || '—', hint: customer.phone },
        { label: 'City', value: customer.city || '—' },
        { label: 'Pays within', value: plural(customer.creditDays ?? 0, 'day') },
        { label: 'Orders', value: orderRows.length },
        { label: 'Invoiced so far', value: formatMoney(sumBy(invoiceRows, 'total')) },
        { label: 'Still owes', value: formatMoney(sumBy(invoiceRows, 'due')) }
      ]}
      header={(customer) => ({
        title: customer.name,
        description: customer.code,
        actions: (
          <FormSheetTrigger label='Edit' icon='edit' variant='outline'>
            {(sheet) => <CustomerFormSheet customer={customer} {...sheet} />}
          </FormSheetTrigger>
        )
      })}
    >
      {() => (
        <>
          <Panel title='Orders'>
            <RecordTable
              entity='salesOrders'
              columns={ORDER_COLUMNS}
              rows={orderRows}
              emptyMessage='No orders yet.'
            />
          </Panel>
          <Panel title='Invoices'>
            <RecordTable
              entity='invoices'
              columns={INVOICE_COLUMNS}
              rows={invoiceRows}
              emptyMessage='No invoices yet.'
            />
          </Panel>
        </>
      )}
    </DetailPage>
  );
}
