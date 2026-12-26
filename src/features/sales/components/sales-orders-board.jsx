import { DueLabel } from '@/components/erp/due-label';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { BoardCardBody, RecordBoard } from '@/components/erp/record-board';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { formatMoneyShort } from '@/lib/format-values';
import { lineSummary } from '@/lib/line-summary';
import { toastResult } from '@/lib/toast-result';
import { useSetSalesOrderStatusMutation } from '../api/mutations';
import { useSalesOrdersListQuery } from '../api/queries';

const STATUSES = ['DRAFT', 'CONFIRMED', 'PARTIALLY_DELIVERED', 'DELIVERED', 'CLOSED', 'CANCELLED'];
const MOVES = [
  {
    from: ['DRAFT'],
    to: 'CONFIRMED',
    title: (row) => `Confirm ${row.code}?`,
    description: 'Production is planned for anything not already in stock.',
    confirmLabel: 'Confirm order',
    isBlocked: (row) => !row.lines?.length
  },
  {
    from: ['DELIVERED'],
    to: 'CLOSED',
    title: (row) => `Close ${row.code}?`,
    description: 'The order is finished and leaves the open list.',
    confirmLabel: 'Close order'
  },
  {
    from: ['DRAFT', 'CONFIRMED'],
    to: 'CANCELLED',
    title: (row) => `Cancel ${row.code}?`,
    description: 'Work orders that have not started are cancelled too.',
    confirmLabel: 'Cancel order'
  }
];

function OrderCard(row) {
  const isOpen = !['DELIVERED', 'CLOSED', 'CANCELLED'].includes(row.status);
  return (
    <BoardCardBody
      entity='salesOrders'
      id={row.id}
      code={row.code}
      aside={formatMoneyShort(row.total)}
      title={row.customer?.name}
      detail={lineSummary(row.lines)}
      footer={<DueLabel day={row.dueDate} isLate={row.isLate} />}
    >
      {isOpen ? <ProgressMeter value={row.progress} label={`${row.code} progress`} /> : null}
    </BoardCardBody>
  );
}

export function SalesOrdersBoard({ list }) {
  const canMove = useCan()('sales.manage');
  const { mutate } = useSetSalesOrderStatusMutation(
    toastResult({ success: 'Order updated', error: 'The order could not be updated' })
  );
  return (
    <RecordBoard
      entity='salesOrders'
      statuses={STATUSES}
      list={list}
      useRows={useSalesOrdersListQuery}
      renderCard={OrderCard}
      moves={canMove ? MOVES : []}
      hint={
        canMove
          ? 'That step needs more detail. Open the order and choose Deliver or Add products.'
          : 'Your role can look at these orders but not move them.'
      }
      onMove={mutate}
    />
  );
}
