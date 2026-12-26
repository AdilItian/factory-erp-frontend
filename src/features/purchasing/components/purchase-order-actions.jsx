'use client';

import { ConfirmButton } from '@/components/erp/confirm-button';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import LoadingButton from '@/components/ui/loading-button';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { toastResult } from '@/lib/toast-result';
import { useSetPurchaseOrderStatusMutation } from '../api/mutations';
import { PaySupplierSheet } from './pay-supplier-sheet';
import { PurchaseOrderFormSheet, PurchaseOrderLinesSheet } from './purchase-order-form-sheets';
import { ReceiveGoodsSheet } from './receive-goods-sheet';

const STATUS_MESSAGES = {
  CONFIRMED: 'Order confirmed with the supplier',
  CLOSED: 'Order closed',
  CANCELLED: 'Order cancelled'
};

export function PurchaseOrderActions({ order }) {
  const can = useCan();
  const { mutate, isPending } = useSetPurchaseOrderStatusMutation(
    toastResult({
      success: (_, { status }) => STATUS_MESSAGES[status],
      error: 'The order could not be updated'
    })
  );
  const setStatus = (status) => mutate({ id: order.id, status });
  const isDraft = order.status === 'DRAFT';
  const canOrder = can('purchasing.order');
  const canPay = order.due > 0 && can('money.record');

  return (
    <>
      {canOrder && ['DRAFT', 'CONFIRMED'].includes(order.status) ? (
        <ConfirmButton
          title={`Cancel ${order.code}?`}
          description='The supplier should be told too. Nothing has been received yet.'
          confirmLabel='Cancel order'
          isPending={isPending}
          onConfirm={() => setStatus('CANCELLED')}
        >
          Cancel order
        </ConfirmButton>
      ) : null}
      {canOrder && isDraft ? (
        <>
          <FormSheetTrigger label='Edit' icon='edit' variant='outline'>
            {(sheet) => <PurchaseOrderFormSheet order={order} {...sheet} />}
          </FormSheetTrigger>
          <FormSheetTrigger
            label={order.lines.length ? 'Change materials' : 'Add materials'}
            variant={order.lines.length ? 'outline' : undefined}
          >
            {(sheet) => <PurchaseOrderLinesSheet order={order} {...sheet} />}
          </FormSheetTrigger>
          {order.lines.length ? (
            <LoadingButton
              type='button'
              isLoading={isPending}
              onClick={() => setStatus('CONFIRMED')}
            >
              Confirm order
            </LoadingButton>
          ) : null}
        </>
      ) : null}
      {canPay ? (
        <FormSheetTrigger label='Record payment' icon='billing' variant='outline'>
          {(sheet) => <PaySupplierSheet order={order} {...sheet} />}
        </FormSheetTrigger>
      ) : null}
      {can('purchasing.receive') && ['CONFIRMED', 'PARTIALLY_RECEIVED'].includes(order.status) ? (
        <FormSheetTrigger label='Receive goods' icon='mrn'>
          {(sheet) => <ReceiveGoodsSheet order={order} {...sheet} />}
        </FormSheetTrigger>
      ) : null}
      {canOrder && order.status === 'RECEIVED' ? (
        <LoadingButton
          type='button'
          variant='outline'
          isLoading={isPending}
          onClick={() => setStatus('CLOSED')}
        >
          Close order
        </LoadingButton>
      ) : null}
    </>
  );
}
