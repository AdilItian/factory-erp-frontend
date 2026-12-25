'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { CrudFormSheet } from '@/components/erp/crud-form-sheet';
import { LinesSheet } from '@/components/erp/lines-sheet';
import { Icons } from '@/components/icons';
import { compactPayload } from '@/lib/compact-payload';
import { codeNameLabel, getEntityId, getEntityName, mapToOptions, refId } from '@/lib/entity';
import { recordHref } from '@/lib/record-links';
import { formatMoney, formatNumber } from '@/lib/format-values';
import { mainLocationId, todayValue } from '@/lib/starting-values';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useCatalog } from '@/hooks/use-catalog';
import { useCustomersOptionsQuery, useSalesOrderDetailQuery } from '../api/queries';
import {
  useAddSalesOrderLineMutation,
  useCreateSalesOrderMutation,
  useRemoveSalesOrderLineMutation,
  useUpdateSalesOrderMutation
} from '../api/mutations';
import {
  SALES_ORDER_DEFAULTS,
  SO_LINE_DEFAULTS,
  getSalesOrderFormSections,
  getSalesOrderLineFormSections,
  salesOrderLineSchema,
  salesOrderSchema
} from '../constants/sales-order-form-config';

function valuesFromOrder(row, locations) {
  if (!row) {
    return {
      ...SALES_ORDER_DEFAULTS,
      orderDate: todayValue(),
      locationId: mainLocationId(locations)
    };
  }
  return {
    customerId: refId(row.customerId) || refId(row.customer),
    locationId: refId(row.locationId) || refId(row.location),
    shipToId: refId(row.shipToId) || refId(row.shipTo) || '__none__',
    orderDate: (row.orderDate ?? '').toString().slice(0, 10),
    dueDate: (row.dueDate ?? '').toString().slice(0, 10),
    notes: row.notes ?? ''
  };
}

export function SalesOrderFormSheet({ order, open, onOpenChange }) {
  const router = useRouter();
  const isEdit = Boolean(order);
  const catalog = useCatalog();
  const { data: customers = [] } = useCustomersOptionsQuery({ enabled: open });
  const customerOptions = useMemo(() => mapToOptions(customers, codeNameLabel), [customers]);
  const locationOptions = useMemo(
    () => mapToOptions(catalog.locations, codeNameLabel),
    [catalog.locations]
  );
  const sections = useMemo(
    () => getSalesOrderFormSections(customerOptions, locationOptions),
    [customerOptions, locationOptions]
  );
  const defaultValues = useMemo(
    () => valuesFromOrder(order, catalog.locations),
    [order, catalog.locations]
  );

  const { mutate: createRow, isPending: isCreating } = useCreateSalesOrderMutation({
    onSuccess: (created) => {
      toast.success('Sales order created');
      onOpenChange(false);
      router.push(recordHref('salesOrders', created.id));
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create sales order'));
    }
  });
  const { mutate: updateRow, isPending: isUpdating } = useUpdateSalesOrderMutation({
    onSuccess: () => {
      toast.success('Sales order updated');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update sales order'));
    }
  });

  return (
    <CrudFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? 'Edit sales order' : 'New sales order'}
      description='Who ordered, and when they need it. You add the products next.'
      schema={salesOrderSchema}
      defaultValues={defaultValues}
      sections={sections}
      onSubmit={(values) => {
        const payload = compactPayload(values);
        if (isEdit) {
          updateRow({ id: getEntityId(order), payload });
          return;
        }
        createRow(payload);
      }}
      isPending={isCreating || isUpdating}
      isEdit={isEdit}
      formId='sales-order-form'
      createLabel='Create sales order'
      resetKey={getEntityId(order) || 'new'}
    />
  );
}

export function SalesOrderLinesSheet({ order, open, onOpenChange }) {
  const orderId = getEntityId(order);
  const catalog = useCatalog();
  const { data: detail } = useSalesOrderDetailQuery(orderId, {
    enabled: open && Boolean(orderId)
  });
  const itemOptions = useMemo(
    () => mapToOptions(catalog.products, codeNameLabel),
    [catalog.products]
  );
  const sections = useMemo(() => getSalesOrderLineFormSections(itemOptions), [itemOptions]);
  const lines = detail?.lines ?? order?.lines ?? [];

  const { mutate: addLine, isPending } = useAddSalesOrderLineMutation({
    onSuccess: () => toast.success('Line added'),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to add line'));
    }
  });
  const { mutate: removeLine } = useRemoveSalesOrderLineMutation({
    onSuccess: () => toast.success('Line removed'),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to remove line'));
    }
  });

  return (
    <LinesSheet
      open={open}
      onOpenChange={onOpenChange}
      title='Products on order'
      description={`Items on ${getEntityName(order, order?.code)}.`}
      schema={salesOrderLineSchema}
      defaultValues={SO_LINE_DEFAULTS}
      sections={sections}
      listTitle='On this order'
      listDescription='Remove a line if it should not ship with this order.'
      listIcon='salesOrder'
      rows={lines}
      emptyMessage='No lines yet.'
      addLabel='Add line'
      isPending={isPending}
      formId='so-line-form'
      onAdd={(values) => addLine({ id: orderId, payload: compactPayload(values) })}
      renderRow={(line) => (
        <div key={line.id} className='flex items-center justify-between gap-3 px-4 py-2.5'>
          <div className='min-w-0'>
            <p className='truncate text-sm font-medium'>
              {line.item ? codeNameLabel(line.item) : line.itemId}
            </p>
            <p className='text-muted-foreground text-xs'>
              {[line.variant, formatNumber(line.quantity), `at ${formatMoney(line.unitPrice)}`]
                .filter(Boolean)
                .join(', ')}
            </p>
          </div>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='text-muted-foreground size-8'
            onClick={() => removeLine({ id: orderId, lineId: line.id })}
          >
            <Icons.trash className='size-4' />
          </Button>
        </div>
      )}
    />
  );
}
