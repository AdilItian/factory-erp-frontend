'use client';

import { useMemo } from 'react';
import { z } from 'zod';
import { ConfirmButton } from '@/components/erp/confirm-button';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import LoadingButton from '@/components/ui/loading-button';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { plural } from '@/lib/format-values';
import { buildQuantityForm } from '@/lib/quantity-form';
import { toastResult } from '@/lib/toast-result';
import {
  useAskToBuyMutation,
  useBuyForRequestMutation,
  useConfirmRequestMutation,
  useIssueRequestMutation,
  useStopRequestMutation
} from '../api/mutations';
import { DECLINE_SECTIONS, declineSchema } from '../constants/request-form-config';

function IssueSheet({ request, ...sheet }) {
  const form = useMemo(
    () =>
      buildQuantityForm(
        request.lines
          .filter((line) => line.canIssue > 0)
          .map((line) => ({
            id: line.id,
            label: line.item?.name,
            max: line.canIssue,
            suggested: line.canIssue
          }))
      ),
    [request]
  );
  const { mutate, isPending } = useIssueRequestMutation(
    toastResult({
      success: `Issued. ${request.requestedBy} was told.`,
      error: 'The materials could not be issued',
      onDone: () => sheet.onOpenChange(false)
    })
  );
  return (
    <CrudFormSheet
      {...sheet}
      title={`Issue ${request.code}`}
      description='Only what is on the shelf is listed. Anything left stays open on the request.'
      schema={z.object(form.shape)}
      defaultValues={form.defaults}
      sections={[
        { id: 'materials', title: 'What you hand over', icon: 'min', fields: form.fields }
      ]}
      onSubmit={(values) => mutate({ id: request.id, lines: form.toLines(values) })}
      isPending={isPending}
      formId='issue-request-form'
      createLabel='Issue materials'
      loadingText='Saving…'
    />
  );
}

function DeclineSheet({ request, ...sheet }) {
  const { mutate, isPending } = useStopRequestMutation(
    toastResult({
      success: `Declined. ${request.requestedBy} was told why.`,
      error: 'The request could not be declined',
      onDone: () => sheet.onOpenChange(false)
    })
  );
  return (
    <CrudFormSheet
      {...sheet}
      title={`Decline ${request.code}?`}
      description={`${request.requestedBy} gets your reason as a message.`}
      schema={declineSchema}
      defaultValues={{ reason: '' }}
      sections={DECLINE_SECTIONS}
      onSubmit={({ reason }) => mutate({ id: request.id, status: 'DECLINED', reason })}
      isPending={isPending}
      formId='decline-request-form'
      createLabel='Decline request'
      loadingText='Saving…'
    />
  );
}

function StoreActions({ request }) {
  const { mutate: askToBuy, isPending } = useAskToBuyMutation(
    toastResult({
      success: 'Purchasing was asked to buy what is missing',
      error: 'Purchasing could not be asked'
    })
  );
  return (
    <>
      {request.status === 'REQUESTED' ? (
        <FormSheetTrigger label='Decline' icon='close' variant='outline'>
          {(sheet) => <DeclineSheet request={request} {...sheet} />}
        </FormSheetTrigger>
      ) : null}
      {request.toBuy && !request.buyAskedAt ? (
        <LoadingButton
          type='button'
          variant={request.canIssue ? 'outline' : 'default'}
          isLoading={isPending}
          onClick={() => askToBuy(request.id)}
        >
          Ask purchasing to buy
        </LoadingButton>
      ) : null}
      {request.canIssue ? (
        <FormSheetTrigger label='Issue materials' icon='min'>
          {(sheet) => <IssueSheet request={request} {...sheet} />}
        </FormSheetTrigger>
      ) : null}
    </>
  );
}

/** What the signed-in person can do next with a request. */
export function RequestActions({ request }) {
  const can = useCan();
  const { person } = useDemoRole();
  const isMine = request.requestedById === person.id;
  const { mutate: buy, isPending: isBuying } = useBuyForRequestMutation(
    toastResult({
      success: (saved) => `${plural(saved.purchaseOrders.length, 'purchase order')} drafted`,
      error: 'The purchase orders could not be made'
    })
  );
  const { mutate: confirm, isPending: isConfirming } = useConfirmRequestMutation(
    toastResult({ success: 'Confirmed. The store was told.', error: 'It could not be confirmed' })
  );
  const { mutate: stop, isPending: isStopping } = useStopRequestMutation(
    toastResult({ success: 'Request cancelled', error: 'The request could not be cancelled' })
  );

  return (
    <>
      {isMine && request.status === 'REQUESTED' ? (
        <ConfirmButton
          title={`Cancel ${request.code}?`}
          description='The store is told that you no longer need these materials.'
          confirmLabel='Cancel request'
          isPending={isStopping}
          onConfirm={() => stop({ id: request.id, status: 'CANCELLED' })}
        >
          Cancel request
        </ConfirmButton>
      ) : null}
      {request.isOpen && can('materials.issue') ? <StoreActions request={request} /> : null}
      {request.toBuy && can('materials.buy') ? (
        <LoadingButton type='button' isLoading={isBuying} onClick={() => buy(request.id)}>
          Make purchase orders
        </LoadingButton>
      ) : null}
      {request.status === 'ISSUED' && can('materials.request') ? (
        <LoadingButton type='button' isLoading={isConfirming} onClick={() => confirm(request.id)}>
          I received them
        </LoadingButton>
      ) : null}
    </>
  );
}
