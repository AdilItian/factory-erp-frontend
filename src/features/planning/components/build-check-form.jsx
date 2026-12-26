'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { styleField } from '@/components/erp/form-sections';
import { Button } from '@/components/ui/button';
import FormBuilder from '@/components/ui/form-builder';
import { getEntityName, mapToOptions } from '@/lib/entity';

const schema = z.object({
  itemId: z.string().min(1, 'Choose a product'),
  quantity: z
    .string()
    .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, 'Enter a whole number')
});

export function BuildCheckForm({ products, initial, onCheck }) {
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { itemId: initial.item, quantity: String(initial.qty) }
  });
  const fields = useMemo(
    () =>
      [
        {
          name: 'itemId',
          label: 'Product',
          type: 'select',
          placeholder: 'Choose a product',
          options: mapToOptions(products, getEntityName)
        },
        { name: 'quantity', label: 'How many', type: 'text', placeholder: '500' }
      ].map(styleField),
    [products]
  );

  return (
    <form
      onSubmit={handleSubmit(onCheck)}
      className='bg-card flex flex-wrap items-end gap-4 rounded-lg border p-4'
    >
      <FormBuilder
        control={control}
        errors={errors}
        fields={fields}
        className='grid min-w-64 flex-1 gap-4 space-y-0 sm:grid-cols-2'
      />
      <Button type='submit' className='h-10'>
        Check
      </Button>
    </form>
  );
}
