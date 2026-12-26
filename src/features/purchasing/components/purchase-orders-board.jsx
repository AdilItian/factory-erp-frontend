import { DueLabel } from '@/components/erp/due-label';
import { BoardCardBody, RecordBoard } from '@/components/erp/record-board';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { formatMoneyShort, formatQuantity } from '@/lib/format-values';
import { lineSummary } from '@/lib/line-summary';
import { toastResult } from '@/lib/toast-result';
import { useSetPurchaseOrderStatusMutation } from '../api/mutations';
import { usePurchaseOrdersListQuery } from '../api/queries';

const STATUSES = ['DRAFT', 'CONFIRMED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CLOSED', 'CANCELLED'];
const MOVES = [
  {
    from: ['DRAFT'],
    to: 'CONFIRMED',
    title: (row) => `Confirm ${row.code}?`,
    description: 'The materials count as on their way from this supplier.',
    confirmLabel: 'Confirm order',
    isBlocked: (row) => !row.lines?.length
  },
  {
    from: ['RECEIVED'],
    to: 'CLOSED',
    title: (row) => `Close ${row.code}?`,
    description: 'The order is finished and leaves the open list.',
    confirmLabel: 'Close order'
  },
  {
    from: ['DRAFT', 'CONFIRMED'],
    to: 'CANCELLED',
    title: (row) => `Cancel ${row.code}?`,
    description: 'The supplier should be told too. Nothing has been received yet.',
    confirmLabel: 'Cancel order'
  }
];

const quantityWithUnit = (line) => formatQuantity(line.quantity, line.item?.uom);

function OrderCard(row) {
  return (
    <BoardCardBody
      entity='purchaseOrders'
      id={row.id}
      code={row.code}
      aside={formatMoneyShort(row.total)}
      title={row.supplier?.name}
      detail={lineSummary(row.lines, quantityWithUnit)}
      footer={<DueLabel day={row.expectedDate} />}
    />
  );
}

export function PurchaseOrdersBoard({ list }) {
  const canMove = useCan()('purchasing.order');
  const { mutate } = useSetPurchaseOrderStatusMutation(
    toastResult({ success: 'Order updated', error: 'The order could not be updated' })
  );
  return (
    <RecordBoard
      entity='purchaseOrders'
      statuses={STATUSES}
      list={list}
      useRows={usePurchaseOrdersListQuery}
      renderCard={OrderCard}
      moves={canMove ? MOVES : []}
      hint={
        canMove
          ? 'That step needs more detail. Open the order and choose Receive goods or Add materials.'
          : 'Your role can look at these orders but not move them.'
      }
      onMove={mutate}
    />
  );
}
