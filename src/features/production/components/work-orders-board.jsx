import { DueLabel } from '@/components/erp/due-label';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { BoardCardBody, RecordBoard } from '@/components/erp/record-board';
import { formatNumber } from '@/lib/format-values';
import { toastResult } from '@/lib/toast-result';
import { useSetWorkOrderStatusMutation } from '../api/mutations';
import { useWorkOrdersListQuery } from '../api/queries';

const STATUSES = ['DRAFT', 'RELEASED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
const MOVES = [
  {
    from: ['DRAFT'],
    to: 'RELEASED',
    title: (row) => `Send ${row.code} to the floor?`,
    description: 'The factory can start it as soon as the materials are there.',
    confirmLabel: 'Send to floor'
  },
  {
    from: ['RELEASED'],
    to: 'IN_PROGRESS',
    title: (row) => `Start ${row.code}?`,
    description: 'The store has issued its materials.',
    confirmLabel: 'Start work',
    isBlocked: ({ request }) => !request || request.isOpen
  },
  {
    from: ['IN_PROGRESS'],
    to: 'COMPLETED',
    title: (row) => `Finish all of ${row.code}?`,
    description:
      'Every piece still waiting is counted as good at each remaining station and moved to finished stock.',
    confirmLabel: 'Finish all'
  },
  {
    from: ['DRAFT', 'RELEASED'],
    to: 'CANCELLED',
    title: (row) => `Cancel ${row.code}?`,
    description: 'The job is dropped. Materials the store already issued go back on the shelf.',
    confirmLabel: 'Cancel work order'
  }
];

function JobCard(row) {
  const isRunning = row.status === 'IN_PROGRESS';
  return (
    <BoardCardBody
      entity='workOrders'
      id={row.id}
      code={row.code}
      aside={`${formatNumber(row.quantity)} pcs`}
      title={row.item?.name}
      detail={row.salesOrder ? `For ${row.salesOrder.code}` : 'For stock'}
      footer={<DueLabel day={row.dueDate} isLate={row.isLate} />}
    >
      {isRunning ? <ProgressMeter value={row.progress} label={`${row.code} progress`} /> : null}
    </BoardCardBody>
  );
}

export function WorkOrdersBoard({ list }) {
  const { mutate } = useSetWorkOrderStatusMutation(
    toastResult({ success: 'Work order updated', error: 'The work order could not be updated' })
  );
  return (
    <RecordBoard
      entity='workOrders'
      statuses={STATUSES}
      list={list}
      useRows={useWorkOrdersListQuery}
      renderCard={JobCard}
      moves={MOVES}
      hint='A job moves one step at a time, and starts once the store has issued its materials. Open it to ask the store.'
      onMove={mutate}
    />
  );
}
