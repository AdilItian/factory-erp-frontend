'use client';

import { useRouter } from 'next/navigation';
import LoadingButton from '@/components/ui/loading-button';
import { plural } from '@/lib/format-values';
import { recordHref } from '@/lib/record-links';
import { toastResult } from '@/lib/toast-result';
import { useDraftPurchasesMutation } from '../api/mutations';

/** Turns shortages into draft purchase orders, one per supplier. `lines`: `{ itemId, quantity }`. */
export function OrderMaterialsButton({ lines, onDone, children, ...props }) {
  const router = useRouter();
  const { mutate, isPending } = useDraftPurchasesMutation(
    toastResult({
      success: (orders) => `${plural(orders.length, 'draft purchase order')} created`,
      error: 'The purchase order could not be created',
      onDone: (orders) => {
        onDone?.();
        router.push(
          orders.length === 1
            ? recordHref('purchaseOrders', orders[0].id)
            : '/dashboard/purchasing/orders?status=DRAFT'
        );
      }
    })
  );

  return (
    <LoadingButton
      type='button'
      isLoading={isPending}
      disabled={isPending || !lines.length}
      onClick={() => mutate(lines)}
      {...props}
    >
      {children}
    </LoadingButton>
  );
}
