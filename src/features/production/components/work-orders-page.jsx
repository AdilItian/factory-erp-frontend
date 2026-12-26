'use client';

import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import { EntityCellAction } from '@/components/erp/entity-cell-action';
import {
  EntityList,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
  TableSkeleton
} from '@/components/erp/entity-list';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { formatEnumLabel, getEntityId, getEntityName } from '@/lib/entity';
import { formatDay, formatNumber } from '@/lib/format-values';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useLocationField, useProductField } from '@/hooks/use-filter-fields';
import { choiceField, dueDateField, numberField, yesField } from '@/lib/filter-fields';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { useListParams } from '@/hooks/use-list-params';
import { useWorkOrdersListQuery } from '../api/queries';
import { useDeleteWorkOrderMutation, useSetWorkOrderStatusMutation } from '../api/mutations';
import {
  WORK_ORDER_STATUS_OPTIONS,
  nextWorkOrderStatus
} from '../constants/work-order-form-config';
import { WorkOrderFormSheet } from './work-order-form-sheet';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { RecordLink } from '@/components/erp/record-link';
import { StatusBadge } from './status-badge';
import { RecordRow } from '@/components/erp/record-row';
import { WorkOrdersBoard } from './work-orders-board';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const next = nextWorkOrderStatus(data);
  const { mutate: remove, isPending } = useDeleteWorkOrderMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete work order'));
    }
  });
  const { mutate: setStatus } = useSetWorkOrderStatusMutation({
    onSuccess: (_res, variables) => {
      toast.success(`Work order ${formatEnumLabel(variables.status).toLowerCase()}`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update status'));
    }
  });

  return (
    <>
      {editOpen ? (
        <WorkOrderFormSheet workOrder={data} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      <EntityCellAction
        extraItems={
          next
            ? [
                {
                  label: next.label,
                  icon: Icons.check,
                  onClick: () => setStatus({ id: getEntityId(data), status: next.status })
                }
              ]
            : []
        }
        onEdit={() => setEditOpen(true)}
        deletePending={isPending}
        onDelete={(close) =>
          remove(getEntityId(data), {
            onSuccess: () => {
              toast.success(`Deleted “${getEntityName(data, data.code)}”`);
              close();
            }
          })
        }
      />
    </>
  );
}

function WorkOrdersTable() {
  const canEdit = useCan()('production.run');
  const fields = [
    choiceField('status', 'Work order status', WORK_ORDER_STATUS_OPTIONS),
    yesField('isLate', 'Only late work orders'),
    useProductField(),
    useLocationField(),
    dueDateField('dueDate', 'Due date'),
    numberField('quantity', 'Pieces')
  ];
  const list = useListParams({ fields });
  const query = useWorkOrdersListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      board={<WorkOrdersBoard list={list} />}
      searchPlaceholder='Search work orders…'
      emptyMessage='No work orders found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Work order</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>For</TableHead>
            <TableHead className='text-right'>Quantity</TableHead>
            <TableHead>Due</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <RecordRow key={getEntityId(row)} entity='workOrders' id={row.id}>
              <TableCell>
                <RecordLink entity='workOrders' id={row.id}>
                  {row.code}
                </RecordLink>
              </TableCell>
              <TableCell>
                {row.item?.name ?? '—'}
                {row.notes ? (
                  <span className='text-muted-foreground block text-xs'>{row.notes}</span>
                ) : null}
              </TableCell>
              <TableCell>
                {row.salesOrder ? (
                  <RecordLink entity='salesOrders' id={row.salesOrder.id}>
                    {row.salesOrder.code}
                  </RecordLink>
                ) : (
                  <span className='text-muted-foreground'>Stock</span>
                )}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatNumber(row.quantity)}
              </TableCell>
              <TableCell>{formatDay(row.dueDate)}</TableCell>
              <TableCell>
                <ProgressMeter value={row.progress} label={`${row.code} progress`} />
              </TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell>{canEdit ? <CellAction data={row} /> : null}</TableCell>
            </RecordRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export default function WorkOrdersPage() {
  const can = useCan();
  return (
    <PageContainer
      pageTitle='Work orders'
      pageDescription='Every job on the factory floor. Open one to start it or record what each station finished.'
      pageHeaderAction={
        can('production.run') ? (
          <FormSheetTrigger label='Add work order'>
            {({ open, onOpenChange }) => (
              <WorkOrderFormSheet open={open} onOpenChange={onOpenChange} />
            )}
          </FormSheetTrigger>
        ) : null
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <WorkOrdersTable />
      </Suspense>
    </PageContainer>
  );
}
