'use client';

import { ConfirmButton } from '@/components/erp/confirm-button';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import LoadingButton from '@/components/ui/loading-button';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { AskStoreButton } from '@/features/material-requests/components/ask-store-button';
import { toastResult } from '@/lib/toast-result';
import { useSetWorkOrderStatusMutation } from '../api/mutations';
import { RecordOutputSheet } from './record-output-sheet';
import { WorkOrderFormSheet } from './work-order-form-sheet';

const DONE_MESSAGES = {
  RELEASED: 'Sent to the factory floor',
  IN_PROGRESS: 'Work started',
  COMPLETED: 'Finished pieces moved to stock',
  CANCELLED: 'Work order cancelled'
};
const NEXT_STEP = {
  DRAFT: { label: 'Send to floor', status: 'RELEASED' },
  RELEASED: { label: 'Start work', status: 'IN_PROGRESS' }
};

/** The store hands over the materials before a job can start. */
const isReady = ({ status, request }) => status === 'DRAFT' || Boolean(request && !request.isOpen);

export function WorkOrderActions({ order }) {
  const can = useCan();
  const { mutate, isPending } = useSetWorkOrderStatusMutation(
    toastResult({
      success: (_, { status }) => DONE_MESSAGES[status],
      error: 'The work order could not be updated'
    })
  );
  const setStatus = (status) => mutate({ id: order.id, status });
  const next = NEXT_STEP[order.status];

  if (!can('production.run')) return null;
  if (order.status === 'IN_PROGRESS') {
    return (
      <>
        <ConfirmButton
          title={`Finish all of ${order.code}?`}
          description='Every piece still waiting is counted as good at each remaining station and moved to finished stock.'
          confirmLabel='Finish all'
          isPending={isPending}
          onConfirm={() => setStatus('COMPLETED')}
        >
          Finish all
        </ConfirmButton>
        <FormSheetTrigger label='Record output'>
          {(sheet) => <RecordOutputSheet order={order} {...sheet} />}
        </FormSheetTrigger>
      </>
    );
  }
  if (!next) return null;
  return (
    <>
      <ConfirmButton
        title={`Cancel ${order.code}?`}
        description='The job is dropped. Materials the store already issued go back on the shelf.'
        confirmLabel='Cancel work order'
        isPending={isPending}
        onConfirm={() => setStatus('CANCELLED')}
      >
        Cancel work order
      </ConfirmButton>
      <FormSheetTrigger label='Edit' icon='edit' variant='outline'>
        {(sheet) => <WorkOrderFormSheet workOrder={order} {...sheet} />}
      </FormSheetTrigger>
      <AskStoreButton order={order} variant={order.status === 'DRAFT' ? 'outline' : undefined} />
      {isReady(order) ? (
        <LoadingButton type='button' isLoading={isPending} onClick={() => setStatus(next.status)}>
          {next.label}
        </LoadingButton>
      ) : null}
    </>
  );
}
