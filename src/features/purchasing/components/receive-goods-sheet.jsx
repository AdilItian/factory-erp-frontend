'use client';

import { useMemo } from 'react';
import { z } from 'zod';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { useCatalog } from '@/hooks/use-catalog';
import { getEntityName, mapToOptions } from '@/lib/entity';
import { buildQuantityForm } from '@/lib/quantity-form';
import { toastResult } from '@/lib/toast-result';
import { useReceiveGoodsMutation } from '../api/mutations';

function openLines(order) {
  return order.lines
    .map((line) => {
      const left = line.quantity - line.receivedQty;
      return { id: line.id, label: line.item?.name, max: left, suggested: left };
    })
    .filter((line) => line.max > 0);
}

/** Puts arrived goods into a store. Each receipt becomes its own traceable batch. */
export function ReceiveGoodsSheet({ order, open, onOpenChange }) {
  const { stores } = useCatalog();
  const form = useMemo(() => buildQuantityForm(openLines(order)), [order]);
  const defaultStoreId = stores.find((store) => store.type === 'RAW')?.id ?? '';
  const { mutate, isPending } = useReceiveGoodsMutation(
    toastResult({
      success: 'Goods received into stock',
      error: 'The goods could not be received',
      onDone: () => onOpenChange(false)
    })
  );

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Receive ${order.code}`}
      description='Enter what actually arrived. Anything left stays open on the order.'
      schema={z.object({ ...form.shape, storeId: z.string().min(1, 'Choose a store') })}
      defaultValues={{ ...form.defaults, storeId: defaultStoreId }}
      resetKey={defaultStoreId}
      sections={[
        { id: 'goods', title: 'What arrived', icon: 'mrn', fields: form.fields },
        {
          id: 'store',
          title: 'Where it goes',
          icon: 'warehouse',
          fields: [
            {
              name: 'storeId',
              label: 'Store',
              type: 'select',
              placeholder: 'Choose a store',
              options: mapToOptions(stores, getEntityName)
            }
          ]
        }
      ]}
      onSubmit={({ storeId, ...values }) =>
        mutate({ id: order.id, payload: { storeId, lines: form.toLines(values) } })
      }
      isPending={isPending}
      formId='receive-form'
      createLabel='Receive goods'
      loadingText='Saving…'
    />
  );
}
