'use client';

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormSection, styleField } from '@/components/erp/form-sections';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import FormBuilder from '@/components/ui/form-builder';
import { getEntityName, mapToOptions } from '@/lib/entity';
import { formatQuantity } from '@/lib/format-values';
import { LINE_DEFAULTS, getLineFields, lineSchema } from '../constants/request-form-config';

/** Adds materials to a request one by one. `lines`: `{ itemId, quantity }`. */
export function RequestLinesEditor({ materials, lines, onChange, error }) {
  const fields = useMemo(
    () => getLineFields(mapToOptions(materials, getEntityName)).map(styleField),
    [materials]
  );
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ resolver: zodResolver(lineSchema), defaultValues: LINE_DEFAULTS });

  const add = handleSubmit(({ itemId, quantity }) => {
    onChange([
      ...lines.filter((line) => line.itemId !== itemId),
      { itemId, quantity: Number(quantity) }
    ]);
    reset(LINE_DEFAULTS);
  });

  return (
    <FormSection
      section={{ id: 'materials', title: 'Materials', icon: 'boxes', fields: [] }}
      control={control}
      errors={errors}
    >
      <div className='space-y-4 pt-4'>
        <FormBuilder
          control={control}
          errors={errors}
          fields={fields}
          className='grid gap-4 space-y-0 sm:grid-cols-2'
        />
        <Button type='button' variant='outline' onClick={add}>
          <Icons.add className='size-4' />
          Add material
        </Button>
        {error ? <p className='text-destructive text-sm'>{error}</p> : null}
        <ul className='space-y-2'>
          {lines.map((line) => {
            const item = materials.find((row) => row.id === line.itemId);
            return (
              <li
                key={line.itemId}
                className='bg-muted/60 flex items-center gap-3 rounded-md py-1.5 pr-1.5 pl-3 text-sm'
              >
                <span className='min-w-0 flex-1 truncate font-medium'>{item?.name}</span>
                <span className='tabular-nums'>{formatQuantity(line.quantity, item?.uom)}</span>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-8'
                  aria-label={`Remove ${item?.name}`}
                  onClick={() => onChange(lines.filter((row) => row.itemId !== line.itemId))}
                >
                  <Icons.trash className='size-4' />
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </FormSection>
  );
}
