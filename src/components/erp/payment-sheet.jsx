'use client';

import { useMemo } from 'react';
import { z } from 'zod';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { formatMoney } from '@/lib/format-values';

export const PAYMENT_METHODS = [
  { value: 'BANK', label: 'Bank transfer' },
  { value: 'CASH', label: 'Cash' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'CARD', label: 'Card' }
];

const FIELDS = [
  { name: 'amount', label: 'Amount', type: 'text', placeholder: '50000' },
  { name: 'method', label: 'Paid by', type: 'select', options: PAYMENT_METHODS },
  { name: 'date', label: 'Date', type: 'date', placeholder: 'Today' },
  { name: 'reference', label: 'Reference', type: 'text', placeholder: 'Cheque or transfer number' }
];

const buildSchema = (due) =>
  z.object({
    amount: z
      .string()
      .refine((value) => Number(value) > 0, 'Enter an amount')
      .refine((value) => Number(value) <= due + 0.01, `Only ${formatMoney(due)} is due`),
    method: z.string(),
    date: z.string().optional(),
    reference: z.string().optional()
  });

/** Records money received or paid against one document. */
export function PaymentSheet({ title, due, isPending, onSubmit, ...sheet }) {
  const schema = useMemo(() => buildSchema(due), [due]);
  const defaultValues = useMemo(
    () => ({ amount: String(due), method: 'BANK', date: '', reference: '' }),
    [due]
  );

  return (
    <CrudFormSheet
      {...sheet}
      title={title}
      description={`${formatMoney(due)} is still due. Part payments are fine.`}
      schema={schema}
      defaultValues={defaultValues}
      sections={[{ id: 'payment', title: 'Payment', icon: 'post', columns: 2, fields: FIELDS }]}
      onSubmit={onSubmit}
      isPending={isPending}
      formId='payment-form'
      createLabel='Record payment'
      loadingText='Saving…'
    />
  );
}
