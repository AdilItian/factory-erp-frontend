'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StageTrack } from '@/components/erp/stage-track';
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatUnitPrice,
  plural
} from '@/lib/format-values';
import { useBatchTraceQuery } from '../api/queries';
import { BATCH_ENTITIES } from '../constants/batch-sources';

const link = (entity, id, text) => (
  <RecordLink entity={entity} id={id}>
    {text ?? '—'}
  </RecordLink>
);

const MADE_FROM_COLUMNS = [
  { key: 'item', header: 'Material', render: (row) => link('items', row.itemId, row.item?.name) },
  {
    key: 'batch',
    header: 'Batch',
    render: (row) => link('batches', row.batch?.id, row.batch?.code)
  },
  {
    key: 'supplier',
    header: 'Supplier',
    render: (row) => link('suppliers', row.supplier?.id, row.supplier?.name)
  },
  {
    key: 'quantity',
    header: 'Used',
    align: 'right',
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  }
];

const USED_IN_COLUMNS = [
  {
    key: 'workOrder',
    header: 'Work order',
    render: (row) => link('workOrders', row.workOrder?.id, row.workOrder?.code)
  },
  { key: 'item', header: 'Product made', render: (row) => row.item?.name },
  { key: 'quantity', header: 'Used', align: 'right', render: (row) => formatQuantity(row.quantity) }
];

const DELIVERED_COLUMNS = [
  { key: 'date', header: 'Date', render: (row) => formatDay(row.date) },
  {
    key: 'customer',
    header: 'Customer',
    render: (row) => link('customers', row.customer?.id, row.customer?.name)
  },
  {
    key: 'order',
    header: 'Order',
    render: (row) => link('salesOrders', row.salesOrder?.id, row.salesOrder?.code)
  },
  { key: 'code', header: 'Delivery note' },
  {
    key: 'quantity',
    header: 'Pieces',
    align: 'right',
    render: (row) => formatQuantity(row.quantity)
  }
];

const BALANCE_COLUMNS = [
  { key: 'store', header: 'Store', render: (row) => row.store?.name },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  },
  { key: 'value', header: 'Value', align: 'right', render: (row) => formatMoney(row.value) }
];

/** Supplier → factory → customer, showing how far this batch has travelled. */
function journey(trace) {
  const { batch, deliveredTo, usedIn } = trace;
  const isMade = batch.sourceType === 'WORK_ORDER';
  const customers = new Set(deliveredTo.map((row) => row.customer?.id)).size;
  const start = isMade
    ? {
        key: 'source',
        label: 'Materials',
        state: 'DONE',
        hint: plural(trace.madeFrom.length, 'batch', 'batches')
      }
    : {
        key: 'source',
        label: 'Supplier',
        state: 'DONE',
        hint: batch.supplier?.name ?? 'Opening stock'
      };
  const made = isMade
    ? { key: 'made', label: 'Made here', state: 'DONE', hint: batch.sourceCode }
    : {
        key: 'made',
        label: 'Used in production',
        state: usedIn.length ? 'DONE' : 'WAITING',
        hint: usedIn.length ? plural(usedIn.length, 'work order') : 'Not used yet'
      };
  return [
    start,
    made,
    {
      key: 'delivered',
      label: 'With customers',
      state: customers ? 'DONE' : 'WAITING',
      hint: customers ? plural(customers, 'customer') : 'Not delivered yet'
    }
  ];
}

function batchFacts(batch) {
  return [
    { label: 'Item', value: link('items', batch.itemId, batch.item?.name) },
    {
      label: 'Came from',
      value: batch.supplier
        ? link('suppliers', batch.supplier.id, batch.supplier.name)
        : 'Made here',
      hint: batch.sourceCode
        ? link(BATCH_ENTITIES[batch.sourceType], batch.sourceId, batch.sourceCode)
        : null
    },
    { label: 'Date', value: formatDay(batch.receivedAt) },
    { label: 'Quantity', value: formatQuantity(batch.quantity, batch.item?.uom) },
    { label: 'Still in stock', value: formatQuantity(batch.remaining, batch.item?.uom) },
    { label: 'Cost each', value: formatUnitPrice(batch.unitCost) }
  ];
}

export default function BatchDetailPage({ id }) {
  const query = useBatchTraceQuery(id);

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/inventory/batches'
      backLabel='All batches'
      facts={(trace) => batchFacts(trace.batch)}
      header={({ batch }) => ({ title: batch.code, description: batch.item?.name })}
    >
      {(trace) => (
        <>
          <Panel title='Where it has been' padded>
            <StageTrack steps={journey(trace)} label='Batch journey' />
          </Panel>
          {trace.madeFrom.length ? (
            <Panel title='Made from'>
              <RecordTable
                columns={MADE_FROM_COLUMNS}
                rows={trace.madeFrom}
                rowKey={(row, index) => `${row.batchId}-${index}`}
              />
            </Panel>
          ) : null}
          {trace.usedIn.length ? (
            <Panel title='Used in'>
              <RecordTable
                columns={USED_IN_COLUMNS}
                rows={trace.usedIn}
                rowKey={(row, index) => `${row.workOrderId}-${index}`}
              />
            </Panel>
          ) : null}
          <div className='grid gap-5 2xl:grid-cols-2'>
            <Panel
              title='Delivered to'
              description={
                trace.madeFrom.length ? undefined : 'Finished goods that contain this material.'
              }
            >
              <RecordTable
                columns={DELIVERED_COLUMNS}
                rows={trace.deliveredTo}
                rowKey={(row, index) => `${row.deliveryId}-${index}`}
                emptyMessage='None has reached a customer yet.'
              />
            </Panel>
            <Panel title='In stock now'>
              <RecordTable
                columns={BALANCE_COLUMNS}
                rows={trace.balances}
                emptyMessage='All of it has been used.'
              />
            </Panel>
          </div>
        </>
      )}
    </DetailPage>
  );
}
