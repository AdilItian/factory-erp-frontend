'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { formatDay, formatQuantity, plural } from '@/lib/format-values';
import { useMaterialRequestQuery } from '../api/queries';
import { RequestActions } from './request-actions';

const amount = (key) => (row) => formatQuantity(row[key], row.item?.uom);
const amountOrDash = (key) => (row) => (row[key] > 0 ? amount(key)(row) : '—');

const LINE_COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (row) => (
      <RecordLink entity='items' id={row.itemId}>
        {row.item?.name}
      </RecordLink>
    )
  },
  { key: 'quantity', header: 'Asked for', align: 'right', render: amount('quantity') },
  { key: 'issued', header: 'Issued', align: 'right', render: amountOrDash('issuedQty') }
];

const OPEN_COLUMNS = [
  { key: 'inStore', header: 'On the shelf', align: 'right', render: amount('inStore') },
  {
    key: 'missing',
    header: 'Missing',
    align: 'right',
    render: (row) =>
      row.missing > 0 ? (
        <span className='text-destructive font-semibold'>{amount('missing')(row)}</span>
      ) : (
        '—'
      )
  },
  { key: 'coming', header: 'On order', align: 'right', render: amountOrDash('coming') }
];

const ORDER_COLUMNS = [
  {
    key: 'code',
    header: 'Purchase order',
    render: (row) => (
      <RecordLink entity='purchaseOrders' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'supplier', header: 'Supplier', render: (row) => row.supplier?.name },
  { key: 'expected', header: 'Expected', render: (row) => formatDay(row.expectedDate) },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

const ISSUE_COLUMNS = [
  {
    key: 'code',
    header: 'Issue note',
    render: (row) => (
      <RecordLink entity='mins' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.docDate) },
  { key: 'count', header: 'Materials', align: 'right' }
];

const requestFacts = (request) => [
  { label: 'Asked by', value: request.requestedBy },
  { label: 'Store', value: request.store?.name },
  {
    label: 'Needed by',
    value: formatDay(request.neededBy),
    tone: request.isLate ? 'bad' : undefined
  },
  request.workOrder && {
    label: 'Work order',
    value: (
      <RecordLink entity='workOrders' id={request.workOrder.id}>
        {request.workOrder.code}
      </RecordLink>
    ),
    hint: request.workOrder.item?.name
  },
  { label: 'Issued so far', value: `${request.progress}%` },
  request.reason && { label: 'Reason', value: request.reason }
];

function missingText(request) {
  const missing = request.lines.filter((line) => line.missing > 0).length;
  if (!request.isOpen) return null;
  if (!missing) return 'Everything is on the shelf.';
  const text = `${plural(missing, 'material')} not on the shelf`;
  if (!request.toBuy) return `${text}, on order from the supplier.`;
  return request.buyAskedAt ? `${text}. Purchasing was asked to buy.` : `${text}.`;
}

export default function RequestDetailPage({ id }) {
  return (
    <DetailPage
      query={useMaterialRequestQuery(id)}
      backHref='/dashboard/inventory/requests'
      backLabel='All material requests'
      printable
      entity='materialRequests'
      facts={requestFacts}
      header={(request) => ({
        title: request.code,
        description: request.purpose,
        status: request.status,
        actions: <RequestActions request={request} />
      })}
    >
      {(request) => (
        <>
          <Panel title='Materials' description={missingText(request)}>
            <RecordTable
              columns={request.isOpen ? [...LINE_COLUMNS, ...OPEN_COLUMNS] : LINE_COLUMNS}
              rows={request.lines}
            />
          </Panel>
          {request.purchaseOrders.length ? (
            <Panel title='Bought for this request'>
              <RecordTable
                entity='purchaseOrders'
                columns={ORDER_COLUMNS}
                rows={request.purchaseOrders}
              />
            </Panel>
          ) : null}
          {request.issues.length ? (
            <Panel title='Issue notes'>
              <RecordTable columns={ISSUE_COLUMNS} rows={request.issues} />
            </Panel>
          ) : null}
        </>
      )}
    </DetailPage>
  );
}
