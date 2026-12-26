'use client';

import LoadingButton from '@/components/ui/loading-button';
import { LinkButton } from '@/components/ui/link-button';
import { recordHref } from '@/lib/record-links';
import { toastResult } from '@/lib/toast-result';
import { useCreateRequestMutation } from '../api/mutations';

/** Asks the store for everything a job needs, or shows the request that is already open. */
export function AskStoreButton({ order, variant }) {
  const { mutate, isPending } = useCreateRequestMutation(
    toastResult({
      success: (request) => `${request.store.name} was told about ${request.code}`,
      error: 'The store could not be asked'
    })
  );

  if (order.request) {
    return (
      <LinkButton href={recordHref('materialRequests', order.request.id)} variant='outline'>
        {order.request.isOpen ? `Waiting for store, ${order.request.code}` : order.request.code}
      </LinkButton>
    );
  }
  return (
    <LoadingButton
      type='button'
      variant={variant}
      isLoading={isPending}
      onClick={() => mutate({ workOrderId: order.id })}
    >
      Ask store for materials
    </LoadingButton>
  );
}
