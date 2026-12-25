'use client';

import { useMemo } from 'react';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { toastResult } from '@/lib/toast-result';
import { useRecordOutputMutation } from '../api/mutations';
import {
  buildOutputSchema,
  getOutputDefaults,
  getOutputSections
} from '../constants/record-output-form-config';

/** What one station finished: good pieces, rejects and why. `stageId` preselects a station. */
export function RecordOutputSheet({ order, stageId, open, onOpenChange }) {
  const stages = useMemo(() => order.stages.filter((stage) => stage.waiting > 0), [order.stages]);
  const { mutate, isPending } = useRecordOutputMutation(
    toastResult({
      success: 'Output recorded',
      error: 'Output could not be recorded',
      onDone: () => onOpenChange(false)
    })
  );

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Record output for ${order.code}`}
      description='Good pieces move on to the next station. After the last one they become finished stock.'
      schema={buildOutputSchema(stages)}
      defaultValues={getOutputDefaults(stages, stageId)}
      sections={getOutputSections(stages)}
      onSubmit={({ goodQty, rejectedQty, ...values }) =>
        mutate({
          id: order.id,
          payload: {
            ...values,
            goodQty: Number(goodQty || 0),
            rejectedQty: Number(rejectedQty || 0)
          }
        })
      }
      isPending={isPending}
      formId='record-output-form'
      createLabel='Record output'
      loadingText='Saving…'
    />
  );
}
