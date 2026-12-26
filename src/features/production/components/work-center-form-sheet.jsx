'use client';

import { useMemo } from 'react';
import { toast } from 'sonner';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { compactPayload } from '@/lib/compact-payload';
import {
  codeNameLabel,
  getEntityId,
  getEntityName,
  isEntityActive,
  mapToOptions,
  refId
} from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useCatalog } from '@/hooks/use-catalog';
import { useCreateWorkCenterMutation, useUpdateWorkCenterMutation } from '../api/mutations';
import {
  WORK_CENTER_DEFAULTS,
  getWorkCenterFormSections,
  workCenterSchema
} from '../constants/work-center-form-config';

function valuesFromWorkCenter(row) {
  if (!row) return WORK_CENTER_DEFAULTS;
  return {
    code: row.code ?? '',
    name: getEntityName(row, ''),
    type: row.type ?? 'SEWING',
    locationId: refId(row.locationId) || refId(row.location),
    capacityPerDay: String(row.capacityPerDay ?? ''),
    costPerUnit: String(row.costPerUnit ?? ''),
    isActive: isEntityActive(row)
  };
}

export function WorkCenterFormSheet({ workCenter, open, onOpenChange }) {
  const isEdit = Boolean(workCenter);
  const catalog = useCatalog();
  const locationOptions = useMemo(
    () => mapToOptions(catalog.locations, codeNameLabel),
    [catalog.locations]
  );
  const sections = useMemo(() => getWorkCenterFormSections(locationOptions), [locationOptions]);
  const defaultValues = useMemo(() => valuesFromWorkCenter(workCenter), [workCenter]);

  const { mutate: createRow, isPending: isCreating } = useCreateWorkCenterMutation({
    onSuccess: () => {
      toast.success('Station created');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create station'));
    }
  });
  const { mutate: updateRow, isPending: isUpdating } = useUpdateWorkCenterMutation({
    onSuccess: () => {
      toast.success('Station updated');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update station'));
    }
  });

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? 'Edit station' : 'New station'}
      description='Stations used on recipe lines and the shop floor.'
      schema={workCenterSchema}
      defaultValues={defaultValues}
      sections={sections}
      onSubmit={(values) => {
        const payload = compactPayload(values);
        if (isEdit) {
          updateRow({ id: getEntityId(workCenter), payload });
          return;
        }
        createRow(payload);
      }}
      isPending={isCreating || isUpdating}
      isEdit={isEdit}
      formId='work-center-form'
      createLabel='Create station'
      resetKey={getEntityId(workCenter) || 'new'}
    />
  );
}
