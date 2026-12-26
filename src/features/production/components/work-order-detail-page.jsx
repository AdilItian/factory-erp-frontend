'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { Panel } from '@/components/erp/panel';
import { QueryState } from '@/components/erp/query-state';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StageTrack } from '@/components/erp/stage-track';
import { MaterialNeeds } from '@/features/planning/components/material-needs';
import { formatMoney, formatNumber, formatQuantity, formatTime } from '@/lib/format-values';
import { useWorkOrderLogsQuery, useWorkOrderQuery } from '../api/queries';
import { stageSteps } from '../utils/stage-steps';
import { WorkOrderActions } from './work-order-actions';
import { workOrderFacts } from './work-order-facts';

const LOG_COLUMNS = [
  { key: 'at', header: 'When', render: (row) => formatTime(row.at) },
  { key: 'station', header: 'Station', render: (row) => row.workCenter?.name },
  { key: 'good', header: 'Good', align: 'right', render: (row) => formatNumber(row.goodQty) },
  {
    key: 'rejected',
    header: 'Rejected',
    align: 'right',
    render: (row) => formatNumber(row.rejectedQty)
  },
  { key: 'reason', header: 'Why rejected', render: (row) => row.rejectReason || '—' },
  { key: 'operator', header: 'Recorded by' }
];

const USED_COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (row) => (
      <RecordLink entity='items' id={row.itemId}>
        {row.item?.name}
      </RecordLink>
    )
  },
  {
    key: 'batch',
    header: 'Batch',
    render: (row) => (
      <RecordLink entity='batches' id={row.batchId}>
        {row.batch?.code}
      </RecordLink>
    )
  },
  {
    key: 'quantity',
    header: 'Used',
    align: 'right',
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  },
  {
    key: 'cost',
    header: 'Cost',
    align: 'right',
    render: (row) => formatMoney(row.quantity * row.unitCost)
  }
];

function MaterialsPanel({ order }) {
  const isWaiting = ['DRAFT', 'RELEASED'].includes(order.status);
  if (order.consumption.length && !(isWaiting && order.request?.isOpen)) {
    return (
      <Panel
        title={isWaiting ? 'Materials issued by the store' : 'Materials used'}
        description={`${formatMoney(order.materialCost)} of materials went into this job.`}
      >
        <RecordTable
          columns={USED_COLUMNS}
          rows={order.consumption}
          rowKey={(row) => `${row.itemId}-${row.batchId}`}
        />
      </Panel>
    );
  }
  if (order.status === 'CANCELLED') return null;
  return (
    <MaterialNeeds
      itemId={order.itemId}
      quantity={order.quantity}
      workOrderId={order.id}
      canOrder={!order.request}
    />
  );
}

export default function WorkOrderDetailPage({ id }) {
  const query = useWorkOrderQuery(id);
  const logsQuery = useWorkOrderLogsQuery(id);

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/production'
      backLabel='All work orders'
      facts={(order) => workOrderFacts(order)}
      entity='workOrders'
      header={(order) => ({
        title: order.code,
        status: order.status,
        actions: <WorkOrderActions order={order} />
      })}
    >
      {(order) => (
        <>
          <Panel title='Route through the factory' padded>
            <StageTrack steps={stageSteps(order)} label='Stations' />
          </Panel>
          <MaterialsPanel order={order} />
          <Panel title='Output log' description='What each station reported, newest first.'>
            <QueryState query={logsQuery}>
              <RecordTable
                columns={LOG_COLUMNS}
                rows={logsQuery.data?.items}
                emptyMessage='Nothing recorded yet. Start the job, then record what each station finishes.'
              />
            </QueryState>
          </Panel>
        </>
      )}
    </DetailPage>
  );
}
