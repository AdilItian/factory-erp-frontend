'use client';

import { useMemo } from 'react';
import { z } from 'zod';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { buildQuantityForm } from '@/lib/quantity-form';
import { toastResult } from '@/lib/toast-result';
import { useDeliverOrderMutation } from '../api/mutations';

const TRUCK_FIELDS = [
  { name: 'vehicleNo', label: 'Vehicle number', type: 'text', placeholder: 'LEA-1234' },
  { name: 'driverName', label: 'Driver', type: 'text', placeholder: 'Driver name' }
];

function openLines(tracking) {
  return tracking.lines
    .map((line) => ({
      id: line.lineId,
      label: [line.item?.name, line.variant].filter(Boolean).join(', '),
      max: line.quantity - line.deliveredQty,
      suggested: Math.min(line.readyQty, line.quantity - line.deliveredQty)
    }))
    .filter((line) => line.max > 0);
}

/** Sends goods to the customer. The delivery note and invoice are made automatically. */
export function DeliverOrderSheet({ order, tracking, open, onOpenChange }) {
  const form = useMemo(() => buildQuantityForm(openLines(tracking)), [tracking]);
  const { mutate, isPending } = useDeliverOrderMutation(
    toastResult({
      success: 'Delivery recorded and invoice created',
      error: 'The delivery could not be recorded',
      onDone: () => onOpenChange(false)
    })
  );

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Deliver ${order.code}`}
      description='Quantities start at what is packed and ready. Change them to send part of the order.'
      schema={z.object({ ...form.shape, vehicleNo: z.string(), driverName: z.string() })}
      defaultValues={{ ...form.defaults, vehicleNo: '', driverName: '' }}
      sections={[
        { id: 'goods', title: 'What is leaving', icon: 'package', fields: form.fields },
        { id: 'truck', title: 'Vehicle', icon: 'gatePass', columns: 2, fields: TRUCK_FIELDS }
      ]}
      onSubmit={({ vehicleNo, driverName, ...values }) =>
        mutate({
          id: order.id,
          payload: { lines: form.toLines(values), vehicleNo, driverName }
        })
      }
      isPending={isPending}
      formId='deliver-form'
      createLabel='Record delivery'
      loadingText='Saving…'
    />
  );
}
