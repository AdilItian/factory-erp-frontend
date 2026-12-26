import { useMemo } from 'react';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { formatQuantity } from '@/lib/format-values';
import { groupMaterials } from '../utils/group-materials';
import { MATERIAL_USE_COLUMNS } from './order-materials';

const COLUMNS = [
  {
    key: 'order',
    header: 'Order',
    render: (use) => (
      <RecordLink entity='salesOrders' id={use.order.id}>
        {use.order.code}
      </RecordLink>
    )
  },
  { key: 'customer', header: 'Customer', render: (use) => use.order.customer?.name },
  ...MATERIAL_USE_COLUMNS
];

function totals({ item, used, needed, toOrder }) {
  return [
    used ? `${formatQuantity(used, item.uom)} used` : null,
    needed ? `${formatQuantity(needed, item.uom)} still needed` : null,
    toOrder ? `${formatQuantity(toOrder, item.uom)} not ordered yet` : null
  ]
    .filter(Boolean)
    .join(', ');
}

/** Which orders each material is going into. */
export function MaterialUse({ rows }) {
  const groups = useMemo(() => groupMaterials(rows), [rows]);

  return (
    <div className='divide-background divide-y-8'>
      {groups.map((group) => (
        <section key={group.id} className='min-w-0'>
          <header className='flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3'>
            <div>
              <h2 className='text-base font-semibold'>
                <RecordLink entity='items' id={group.item.id}>
                  {group.item.name}
                </RecordLink>
              </h2>
              <p className='text-muted-foreground text-sm'>{totals(group)}</p>
            </div>
            <StatusBadge status={group.status} />
          </header>
          <RecordTable columns={COLUMNS} rows={group.orders} />
        </section>
      ))}
    </div>
  );
}
