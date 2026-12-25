'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { Panel } from '@/components/erp/panel';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { QueryState } from '@/components/erp/query-state';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StageTrack } from '@/components/erp/stage-track';
import { StatusBadge } from '@/components/erp/status-badge';
import { formatDay, formatMoney, formatNumber } from '@/lib/format-values';
import { useOrderTrackingQuery, useSalesOrderDetailQuery } from '../api/queries';
import { OrderBlockers } from '@/components/erp/order-blockers';
import { SalesOrderActions } from './sales-order-actions';
import { salesOrderFacts } from './sales-order-facts';

const lineColumns = (tracking) => {
  const readyByLine = new Map(tracking?.lines.map((line) => [line.lineId, line.readyQty]));
  return [
    {
      key: 'item',
      header: 'Product',
      render: (line) => (
        <>
          <RecordLink entity='items' id={line.itemId}>
            {line.item?.name}
          </RecordLink>
          <span className='text-muted-foreground block text-xs'>{line.variant}</span>
        </>
      )
    },
    {
      key: 'quantity',
      header: 'Ordered',
      align: 'right',
      render: (line) => formatNumber(line.quantity)
    },
    {
      key: 'ready',
      header: 'Ready to send',
      align: 'right',
      render: (line) => formatNumber(readyByLine.get(line.id))
    },
    {
      key: 'delivered',
      header: 'Delivered',
      align: 'right',
      render: (line) => formatNumber(line.deliveredQty)
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      render: (line) => formatMoney(line.unitPrice)
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (line) => formatMoney(line.quantity * line.unitPrice)
    }
  ];
};

const WORK_ORDER_COLUMNS = [
  {
    key: 'code',
    header: 'Work order',
    render: (row) => (
      <RecordLink entity='workOrders' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'item', header: 'Product', render: (row) => row.item?.name },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (row) => formatNumber(row.quantity)
  },
  { key: 'due', header: 'Due', render: (row) => formatDay(row.dueDate) },
  { key: 'progress', header: 'Progress', render: (row) => <ProgressMeter value={row.progress} /> },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

const DELIVERY_COLUMNS = [
  { key: 'code', header: 'Delivery note' },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.date) },
  {
    key: 'pieces',
    header: 'Pieces',
    align: 'right',
    render: (row) => formatNumber(row.lines.reduce((sum, line) => sum + line.quantity, 0))
  },
  { key: 'vehicleNo', header: 'Vehicle' }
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
  { key: 'total', header: 'Total', align: 'right', render: (row) => formatMoney(row.total) },
  { key: 'due', header: 'Still due', align: 'right', render: (row) => formatMoney(row.due) },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

function OrderJourney({ tracking }) {
  return (
    <>
      <Panel title='Where this order is' padded>
        <StageTrack steps={tracking.milestones} label='Order progress' />
      </Panel>
      {tracking.blockers.length ? (
        <Panel title='What is holding it up'>
          <OrderBlockers blockers={tracking.blockers} />
        </Panel>
      ) : null}
    </>
  );
}

function RelatedRecords({ tracking }) {
  return (
    <>
      <Panel title='Work orders' description='The jobs making the products on this order.'>
        <RecordTable
          entity='workOrders'
          columns={WORK_ORDER_COLUMNS}
          rows={tracking.workOrders}
          emptyMessage='No production needed yet, or stock already covers this order.'
        />
      </Panel>
      <div className='grid gap-5 xl:grid-cols-2'>
        <Panel title='Deliveries'>
          <RecordTable
            columns={DELIVERY_COLUMNS}
            rows={tracking.deliveries}
            emptyMessage='Nothing delivered yet.'
          />
        </Panel>
        <Panel title='Invoices'>
          <RecordTable
            entity='invoices'
            columns={INVOICE_COLUMNS}
            rows={tracking.invoices}
            emptyMessage='An invoice is made with each delivery.'
          />
        </Panel>
      </div>
    </>
  );
}

export default function SalesOrderDetailPage({ id }) {
  const query = useSalesOrderDetailQuery(id);
  const trackingQuery = useOrderTrackingQuery(id);
  const tracking = trackingQuery.data;

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/sales/orders'
      backLabel='All orders'
      printable
      facts={(order) => salesOrderFacts(order)}
      entity='salesOrders'
      header={(order) => ({
        title: order.code,
        description: order.notes,
        status: order.status,
        actions: <SalesOrderActions order={order} tracking={tracking} />
      })}
    >
      {(order) => (
        <>
          <QueryState query={trackingQuery}>
            {tracking ? <OrderJourney tracking={tracking} /> : null}
          </QueryState>
          <Panel title='Products on order'>
            <RecordTable
              columns={lineColumns(tracking)}
              rows={order.lines}
              emptyMessage='Add the products this customer wants, then confirm the order.'
            />
          </Panel>
          {tracking ? <RelatedRecords tracking={tracking} /> : null}
        </>
      )}
    </DetailPage>
  );
}
