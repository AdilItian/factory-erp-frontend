'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { Panel } from '@/components/erp/panel';
import { RecordTable } from '@/components/erp/record-table';
import { formatDay, formatMoney, formatNumber } from '@/lib/format-values';
import { useInvoiceQuery, usePaymentsListQuery } from '../api/queries';
import { invoiceFacts } from './invoice-facts';
import { InvoiceActions } from './invoice-actions';

const LINE_COLUMNS = [
  { key: 'item', header: 'Product', render: (line) => line.item?.name },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (line) => formatNumber(line.quantity)
  },
  { key: 'price', header: 'Price', align: 'right', render: (line) => formatMoney(line.unitPrice) },
  {
    key: 'total',
    header: 'Total',
    align: 'right',
    render: (line) => formatMoney(line.quantity * line.unitPrice)
  }
];

const PAYMENT_COLUMNS = [
  { key: 'date', header: 'Date', render: (row) => formatDay(row.date) },
  { key: 'code', header: 'Payment' },
  { key: 'reference', header: 'Reference', render: (row) => row.reference || '—' },
  { key: 'amount', header: 'Amount', align: 'right', render: (row) => formatMoney(row.amount) }
];

export default function InvoiceDetailPage({ id }) {
  const query = useInvoiceQuery(id);
  const { data: payments } = usePaymentsListQuery({ invoiceId: id, limit: 100 });

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/finance/invoices'
      backLabel='All invoices'
      printable
      facts={invoiceFacts}
      header={(invoice) => ({
        title: invoice.code,
        status: invoice.status,
        actions: <InvoiceActions invoice={invoice} />
      })}
    >
      {(invoice) => (
        <>
          <Panel title='Goods on this invoice'>
            <RecordTable columns={LINE_COLUMNS} rows={invoice.lines} />
          </Panel>
          <Panel title='Payments' className='print:hidden'>
            <RecordTable
              columns={PAYMENT_COLUMNS}
              rows={payments?.items}
              emptyMessage='No payment yet.'
            />
          </Panel>
        </>
      )}
    </DetailPage>
  );
}
