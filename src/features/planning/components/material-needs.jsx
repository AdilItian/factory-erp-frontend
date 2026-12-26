'use client';

import { Panel } from '@/components/erp/panel';
import { QueryState } from '@/components/erp/query-state';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { formatQuantity, plural } from '@/lib/format-values';
import { useBuildCheckQuery } from '../api/queries';
import { OrderMaterialsButton } from './order-materials-button';

const amount = (key) => (row) => formatQuantity(row[key], row.item?.uom);

const COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (row) => (
      <RecordLink entity='items' id={row.itemId}>
        {row.item?.name}
      </RecordLink>
    )
  },
  { key: 'required', header: 'Needed', align: 'right', render: amount('required') },
  { key: 'available', header: 'In stock', align: 'right', render: amount('available') },
  { key: 'reserved', header: 'Kept for other jobs', align: 'right', render: amount('reserved') },
  {
    key: 'shortage',
    header: 'Missing',
    align: 'right',
    render: (row) =>
      row.shortage > 0 ? (
        <span className='text-destructive font-semibold'>{amount('shortage')(row)}</span>
      ) : (
        '—'
      )
  },
  { key: 'onOrder', header: 'On its way', align: 'right', render: amount('onOrder') },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StatusBadge status={row.shortage > 0 ? 'SHORT' : 'OK'} />
  }
];

export function MaterialNeedsTable({ check }) {
  return <RecordTable columns={COLUMNS} rows={check.materials} rowKey={(row) => row.itemId} />;
}

/** What still has to be bought, leaving out what suppliers are already sending. */
export const linesToOrder = (check) =>
  (check?.materials ?? [])
    .filter((row) => row.shortage > row.onOrder)
    .map((row) => ({ itemId: row.itemId, quantity: Math.ceil(row.shortage - row.onOrder) }));

function summary(check) {
  const missing = (check?.materials ?? []).filter((row) => row.shortage > 0).length;
  if (!missing) return 'Wastage is included.';
  return `${plural(missing, 'material')} missing before this can start.`;
}

/** Materials a job needs against what is in stock, with a way to order what is missing. */
export function MaterialNeeds({ itemId, quantity, workOrderId, canOrder = true }) {
  const query = useBuildCheckQuery({ itemId, quantity, workOrderId });
  const toOrder = linesToOrder(query.data);
  const can = useCan();

  return (
    <Panel
      title='Materials needed'
      description={summary(query.data)}
      action={
        canOrder && toOrder.length && can('purchasing.order') ? (
          <OrderMaterialsButton lines={toOrder} size='sm' variant='outline'>
            Order what is missing
          </OrderMaterialsButton>
        ) : null
      }
    >
      <QueryState query={query}>
        {query.data ? <MaterialNeedsTable check={query.data} /> : null}
      </QueryState>
    </Panel>
  );
}
