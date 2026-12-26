'use client';

import { useMemo, useState } from 'react';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { useCatalog } from '@/hooks/use-catalog';
import { getEntityName, mapToOptions } from '@/lib/entity';
import { todayValue } from '@/lib/starting-values';
import { toastResult } from '@/lib/toast-result';
import { useCreateRequestMutation } from '../api/mutations';
import { getRequestSections, requestSchema } from '../constants/request-form-config';
import { RequestLinesEditor } from './request-lines-editor';

/** Asks a store for materials that are not for a work order. Jobs ask from their own page. */
export function RequestFormSheet({ open, onOpenChange }) {
  const { stores, materials } = useCatalog();
  const [lines, setLines] = useState([]);
  const [linesError, setLinesError] = useState('');
  const sections = useMemo(() => getRequestSections(mapToOptions(stores, getEntityName)), [stores]);
  const storeId = stores.find((store) => store.type === 'RAW')?.id ?? '';
  const defaultValues = useMemo(
    () => ({ storeId, purpose: '', neededBy: todayValue() }),
    [storeId]
  );
  const { mutate, isPending } = useCreateRequestMutation(
    toastResult({
      success: (request) => `${request.store.name} was told about ${request.code}`,
      error: 'The request could not be sent',
      onDone: () => onOpenChange(false)
    })
  );

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title='Ask a store for materials'
      description='The store keeper gets a message straight away.'
      schema={requestSchema}
      defaultValues={defaultValues}
      sections={sections}
      extra={
        <RequestLinesEditor
          materials={materials}
          lines={lines}
          error={linesError}
          onChange={(next) => {
            setLines(next);
            setLinesError('');
          }}
        />
      }
      onSubmit={(values) => {
        if (lines.length) mutate({ ...values, lines });
        else setLinesError('Add at least one material');
      }}
      isPending={isPending}
      formId='material-request-form'
      createLabel='Send request'
      loadingText='Sending…'
    />
  );
}
