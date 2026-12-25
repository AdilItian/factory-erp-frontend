import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { formatQuantity, formatShortDay } from '@/lib/format-values';

/** In words: when a material that is not in the store yet will be here. */
export function ArrivalText({ use }) {
  if (use.status === 'ON_ORDER') {
    return (
      <>
        Arrives {formatShortDay(use.arrivesOn)} on{' '}
        <RecordLink entity='purchaseOrders' id={use.purchaseOrder?.id}>
          {use.purchaseOrder?.code}
        </RecordLink>
      </>
    );
  }
  if (use.status === 'NOT_ORDERED') {
    return `Order ${formatQuantity(use.toOrder, use.item?.uom)} now to have it by ${formatShortDay(use.arrivesOn)}`;
  }
  return use.status === 'USED' ? 'Taken from the store' : 'Ready in the store';
}

export const MATERIAL_USE_COLUMNS = [
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (use) => formatQuantity(use.quantity, use.item?.uom)
  },
  { key: 'status', header: 'Status', render: (use) => <StatusBadge status={use.status} /> },
  {
    key: 'arrival',
    header: 'When',
    className: 'min-w-52 whitespace-normal',
    render: (use) => <ArrivalText use={use} />
  },
  {
    key: 'workOrder',
    header: 'Work order',
    render: (use) => (
      <RecordLink entity='workOrders' id={use.workOrder?.id}>
        {use.workOrder?.code}
      </RecordLink>
    )
  }
];

const COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (use) => (
      <RecordLink entity='items' id={use.item?.id}>
        {use.item?.name}
      </RecordLink>
    )
  },
  ...MATERIAL_USE_COLUMNS
];

export function OrderMaterials({ materials }) {
  return (
    <section className='rounded-lg border'>
      <h3 className='border-b px-3 py-2 text-sm font-semibold'>Materials for this order</h3>
      <RecordTable
        columns={COLUMNS}
        rows={materials}
        rowKey={(use) => `${use.workOrderId}-${use.itemId}`}
        emptyMessage='This order is supplied from finished stock, so no materials are needed.'
      />
    </section>
  );
}
