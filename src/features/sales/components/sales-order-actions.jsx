'use client';

import { ConfirmButton } from '@/components/erp/confirm-button';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import LoadingButton from '@/components/ui/loading-button';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { plural } from '@/lib/format-values';
import { toastResult } from '@/lib/toast-result';
import { usePlanProductionMutation, useSetSalesOrderStatusMutation } from '../api/mutations';
import { DeliverOrderSheet } from './deliver-order-sheet';
import { SalesOrderFormSheet, SalesOrderLinesSheet } from './sales-order-form-sheets';

const STATUS_MESSAGES = {
  CONFIRMED: 'Order confirmed and production planned',
  CLOSED: 'Order closed',
  CANCELLED: 'Order cancelled'
};
const CAN_CANCEL = ['DRAFT', 'CONFIRMED'];
const CAN_DELIVER = ['CONFIRMED', 'PARTIALLY_DELIVERED'];

export function SalesOrderActions({ order, tracking }) {
  const can = useCan();
  const canManage = can('sales.manage');
  const { mutate: setStatus, isPending } = useSetSalesOrderStatusMutation(
    toastResult({
      success: (_, { status }) => STATUS_MESSAGES[status],
      error: 'The order could not be updated'
    })
  );
  const { mutate: plan, isPending: isPlanning } = usePlanProductionMutation(
    toastResult({
      success: (created) =>
        created?.length
          ? `${plural(created.length, 'work order')} created`
          : 'Everything on this order is already covered',
      error: 'Production could not be planned'
    })
  );
  const isDraft = order.status === 'DRAFT';
  const isOpen = CAN_DELIVER.includes(order.status);

  return (
    <>
      {canManage && CAN_CANCEL.includes(order.status) ? (
        <ConfirmButton
          title={`Cancel ${order.code}?`}
          description='Work orders that have not started are cancelled too.'
          confirmLabel='Cancel order'
          isPending={isPending}
          onConfirm={() => setStatus({ id: order.id, status: 'CANCELLED' })}
        >
          Cancel order
        </ConfirmButton>
      ) : null}
      {canManage && isDraft ? (
        <>
          <FormSheetTrigger label='Edit' icon='edit' variant='outline'>
            {(sheet) => <SalesOrderFormSheet order={order} {...sheet} />}
          </FormSheetTrigger>
          <FormSheetTrigger
            label={order.lines.length ? 'Change products' : 'Add products'}
            variant={order.lines.length ? 'outline' : undefined}
          >
            {(sheet) => <SalesOrderLinesSheet order={order} {...sheet} />}
          </FormSheetTrigger>
          {order.lines.length ? (
            <LoadingButton
              type='button'
              isLoading={isPending}
              onClick={() => setStatus({ id: order.id, status: 'CONFIRMED' })}
            >
              Confirm order
            </LoadingButton>
          ) : null}
        </>
      ) : null}
      {isOpen ? (
        <>
          {can('production.run') ? (
            <LoadingButton
              type='button'
              variant='outline'
              isLoading={isPlanning}
              onClick={() => plan(order.id)}
            >
              Plan production
            </LoadingButton>
          ) : null}
          {tracking && can('sales.deliver') ? (
            <FormSheetTrigger label='Deliver' icon='gatePass' disabled={!tracking.canDeliver}>
              {(sheet) => <DeliverOrderSheet order={order} tracking={tracking} {...sheet} />}
            </FormSheetTrigger>
          ) : null}
        </>
      ) : null}
      {canManage && order.status === 'DELIVERED' ? (
        <LoadingButton
          type='button'
          isLoading={isPending}
          onClick={() => setStatus({ id: order.id, status: 'CLOSED' })}
        >
          Close order
        </LoadingButton>
      ) : null}
    </>
  );
}
