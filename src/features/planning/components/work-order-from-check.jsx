'use client';

import { useRouter } from 'next/navigation';
import LoadingButton from '@/components/ui/loading-button';
import { useCreateWorkOrderMutation } from '@/features/production/api/mutations';
import { recordHref } from '@/lib/record-links';
import { toastResult } from '@/lib/toast-result';

/** Starts a work order for exactly what was checked. */
export function WorkOrderFromCheck({ check }) {
  const router = useRouter();
  const { mutate, isPending } = useCreateWorkOrderMutation(
    toastResult({
      success: 'Work order created',
      error: 'The work order could not be created',
      onDone: (order) => router.push(recordHref('workOrders', order.id))
    })
  );

  return (
    <LoadingButton
      type='button'
      variant={check.canMake ? 'default' : 'outline'}
      isLoading={isPending}
      onClick={() => mutate({ itemId: check.itemId, bomId: check.bomId, quantity: check.quantity })}
    >
      Create work order
    </LoadingButton>
  );
}
