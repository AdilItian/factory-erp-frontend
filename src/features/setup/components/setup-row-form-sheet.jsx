'use client';

import { useMemo } from 'react';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { toastResult } from '@/lib/toast-result';
import { useCreateSetupRowMutation, useUpdateSetupRowMutation } from '../api/mutations';
import { useSetupOptionsQuery } from '../api/queries';
import {
  setupPayload,
  setupSchema,
  setupSections,
  setupValues,
  toChoices
} from '../utils/setup-form';
import { linkedTables } from '../utils/setup-tables';
import { SetupLinksPicker } from './setup-links-picker';

const NONE = {};

export function SetupRowFormSheet({ list, row, open, onOpenChange }) {
  const isEdit = Boolean(row);
  const { data: options = NONE } = useSetupOptionsQuery(linkedTables(list));
  const schema = useMemo(() => setupSchema(list), [list]);
  const defaultValues = useMemo(() => setupValues(list, row), [list, row]);
  const sections = useMemo(() => setupSections(list, options), [list, options]);
  const pickers = list.fields.filter((field) => field.type === 'links');

  const close = () => onOpenChange(false);
  const create = useCreateSetupRowMutation(
    toastResult({ success: `Added ${list.one}`, error: 'It could not be added', onDone: close })
  );
  const update = useUpdateSetupRowMutation(
    toastResult({ success: `Saved ${list.one}`, error: 'It could not be saved', onDone: close })
  );

  function save(values) {
    const payload = setupPayload(values);
    if (isEdit) update.mutate({ list: list.key, id: row.id, payload });
    else create.mutate({ list: list.key, payload });
  }

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? `Edit ${list.one}` : `New ${list.one}`}
      schema={schema}
      defaultValues={defaultValues}
      sections={sections}
      onSubmit={save}
      isPending={create.isPending || update.isPending}
      isEdit={isEdit}
      formId='setup-row-form'
      createLabel={`Add ${list.one}`}
      loadingText={isEdit ? 'Saving…' : 'Adding…'}
      resetKey={row?.id ?? 'new'}
      extra={({ control, errors }) =>
        pickers.map((field) => (
          <SetupLinksPicker
            key={field.name}
            field={field}
            choices={toChoices(options[field.to])}
            control={control}
            error={errors[field.name]}
          />
        ))
      }
    />
  );
}
