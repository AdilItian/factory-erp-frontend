'use client';

import { PaymentSheet } from '@/components/erp/payment-sheet';
import { toastResult } from '@/lib/toast-result';
import { usePaySupplierMutation } from '../api/mutations';

/** `order` needs `id`, `code` and `due`. */
export function PaySupplierSheet({ order, ...sheet }) {
  const { mutate, isPending } = usePaySupplierMutation(
    toastResult({
      success: 'Payment recorded',
      error: 'The payment could not be recorded',
      onDone: () => sheet.onOpenChange(false)
    })
  );

  return (
    <PaymentSheet
      {...sheet}
      title={`Pay for ${order.code}`}
      due={order.due}
      isPending={isPending}
      onSubmit={(payload) => mutate({ id: order.id, payload })}
    />
  );
}
