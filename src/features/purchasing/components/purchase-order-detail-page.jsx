'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { useBatchesQuery } from '@/features/inventory/api/queries';
import { formatDay, formatMoney, formatQuantity, formatUnitPrice } from '@/lib/format-values';
import { usePurchaseOrderDetailQuery } from '../api/queries';
import { PurchaseOrderActions } from './purchase-order-actions';
import { purchaseOrderFacts } from './purchase-order-facts';

const LINE_COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (line) => (
      <RecordLink entity='items' id={line.itemId}>
        {line.item?.name}
      </RecordLink>
    )
  },
  {
    key: 'quantity',
    header: 'Ordered',
    align: 'right',
    render: (line) => formatQuantity(line.quantity, line.item?.uom)
  },
  {
    key: 'received',
    header: 'Received',
    align: 'right',
    render: (line) => formatQuantity(line.receivedQty, line.item?.uom)
  },
  {
    key: 'price',
    header: 'Price',
    align: 'right',
    render: (line) => formatUnitPrice(line.unitPrice)
  },
  {
    key: 'total',
    header: 'Total',
    align: 'right',
    render: (line) => formatMoney(line.quantity * line.unitPrice)
  }
];

const BATCH_COLUMNS = [
  {
    key: 'code',
    header: 'Batch',
    render: (row) => (
      <RecordLink entity='batches' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'item', header: 'Material', render: (row) => row.item?.name },
  { key: 'date', header: 'Received', render: (row) => formatDay(row.receivedAt) },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  },
  {
    key: 'remaining',
    header: 'Still in stock',
    align: 'right',
    render: (row) => formatQuantity(row.remaining, row.item?.uom)
  }
];

export default function PurchaseOrderDetailPage({ id }) {
  const query = usePurchaseOrderDetailQuery(id);
  const { data: batches } = useBatchesQuery({ sourceId: id, limit: 100 });

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/purchasing/orders'
      backLabel='All purchase orders'
      printable
      facts={(order) => purchaseOrderFacts(order)}
      entity='purchaseOrders'
      header={(order) => ({
        title: order.code,
        description: order.notes,
        status: order.status,
        actions: <PurchaseOrderActions order={order} />
      })}
    >
      {(order) => (
        <>
          <Panel title='Materials on order'>
            <RecordTable
              columns={LINE_COLUMNS}
              rows={order.lines}
              emptyMessage='Add the materials you are buying, then confirm the order.'
            />
          </Panel>
          <Panel title='Batches received' description='Open a batch to see where it was used.'>
            <RecordTable
              entity='batches'
              columns={BATCH_COLUMNS}
              rows={batches?.items}
              emptyMessage='Nothing received yet.'
            />
          </Panel>
        </>
      )}
    </DetailPage>
  );
}
