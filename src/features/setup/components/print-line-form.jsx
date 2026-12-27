'use client';

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { styleField } from '@/components/erp/form-sections';
import { Icons } from '@/components/icons';
import FormBuilder from '@/components/ui/form-builder';
import LoadingButton from '@/components/ui/loading-button';
import {
  PRINT_LINE_DEFAULTS,
  getPrintLineFields,
  printLineSchema
} from '../constants/label-config';

/** An item and how many. `onAdd({ itemId, quantity }, reset)` gets the quantity as a number. */
export function PrintLineForm({ items, quantityLabel, submitLabel, isPending = false, onAdd }) {
  const fields = useMemo(
    () =>
      getPrintLineFields(
        items.map((item) => ({ value: item.id, label: item.name })),
        quantityLabel
      ).map(styleField),
    [items, quantityLabel]
  );
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ resolver: zodResolver(printLineSchema), defaultValues: PRINT_LINE_DEFAULTS });

  return (
    <form
      className='space-y-4'
      onSubmit={handleSubmit(({ itemId, quantity }) =>
        onAdd({ itemId, quantity: Number(quantity) }, () => reset(PRINT_LINE_DEFAULTS))
      )}
    >
      <FormBuilder control={control} errors={errors} fields={fields} />
      <LoadingButton type='submit' variant='outline' isLoading={isPending} className='w-full'>
        <Icons.add className='size-4' />
        {submitLabel}
      </LoadingButton>
    </form>
  );
}
