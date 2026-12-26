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
import { ProgressMeter } from '@/components/erp/progress-meter';
import { RecordLink } from '@/components/erp/record-link';
import { StatusBadge } from '@/components/erp/status-badge';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { formatDay, formatDaysLeft, formatMoney } from '@/lib/format-values';
import { getEntityId, getEntityName } from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useCustomerField } from '@/hooks/use-filter-fields';
import { choiceField, dateField, dueDateField, moneyField, yesField } from '@/lib/filter-fields';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { useListParams } from '@/hooks/use-list-params';
import { useSalesOrdersListQuery } from '../api/queries';
import { useDeleteSalesOrderMutation, useSetSalesOrderStatusMutation } from '../api/mutations';
import {
  SALES_ORDER_STATUS_OPTIONS,
  nextSalesOrderStatus
} from '../constants/sales-order-form-config';
import { SalesOrderFormSheet, SalesOrderLinesSheet } from './sales-order-form-sheets';
import { RecordRow } from '@/components/erp/record-row';
import { SalesOrdersBoard } from './sales-orders-board';
import { lineSummary } from '@/lib/line-summary';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const [linesOpen, setLinesOpen] = useState(false);
  const next = nextSalesOrderStatus(data.status);
  const { mutate: remove, isPending } = useDeleteSalesOrderMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete sales order'));
    }
  });
  const { mutate: setStatus } = useSetSalesOrderStatusMutation({
    onSuccess: (_res, variables) => {
      toast.success(`Order marked ${variables.status.toLowerCase()}`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update sales order'));
    }
  });

  return (
    <>
      {editOpen ? (
        <SalesOrderFormSheet order={data} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      {linesOpen ? (
        <SalesOrderLinesSheet order={data} open={linesOpen} onOpenChange={setLinesOpen} />
      ) : null}
      <EntityCellAction
        extraItems={[
          {
            label: 'Products on order',
            icon: Icons.package,
            onClick: () => setLinesOpen(true)
          },
          ...(next
            ? [
                {
                  label: next.label,
                  icon: Icons.check,
                  onClick: () => setStatus({ id: getEntityId(data), status: next.status })
                }
              ]
            : [])
        ]}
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

function SalesOrdersTable() {
  const canEdit = useCan()('sales.manage');
  const fields = [
    choiceField('status', 'Order status', SALES_ORDER_STATUS_OPTIONS),
    yesField('isLate', 'Only late orders'),
    useCustomerField(),
    dueDateField('dueDate', 'Due date'),
    dateField('orderDate', 'Order date'),
    moneyField('total', 'Order value')
  ];
  const list = useListParams({ fields });
  const query = useSalesOrdersListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      board={<SalesOrdersBoard list={list} />}
      searchPlaceholder='Order number, customer or product…'
      emptyMessage='No sales orders found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Products</TableHead>
            <TableHead>Due</TableHead>
            <TableHead className='text-right'>Value</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <RecordRow key={getEntityId(row)} entity='salesOrders' id={row.id}>
              <TableCell>
                <RecordLink entity='salesOrders' id={row.id}>
                  {row.code}
                </RecordLink>
              </TableCell>
              <TableCell>{row.customer?.name ?? '—'}</TableCell>
              <TableCell className='max-w-56 truncate'>{lineSummary(row.lines)}</TableCell>
              <TableCell>
                {formatDay(row.dueDate)}
                {row.isLate ? (
                  <span className='text-destructive block text-xs font-medium'>
                    {formatDaysLeft(row.daysLeft)}
                  </span>
                ) : null}
              </TableCell>
              <TableCell className='text-right tabular-nums'>{formatMoney(row.total)}</TableCell>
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

export default function SalesOrdersPage() {
  const can = useCan();
  return (
    <PageContainer
      pageTitle='Sales orders'
      pageDescription='What customers have ordered, and how far each order has got. Open one to plan, deliver or invoice it.'
      pageHeaderAction={
        can('sales.manage') ? (
          <FormSheetTrigger label='Add sales order'>
            {({ open, onOpenChange }) => (
              <SalesOrderFormSheet open={open} onOpenChange={onOpenChange} />
            )}
          </FormSheetTrigger>
        ) : null
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <SalesOrdersTable />
      </Suspense>
    </PageContainer>
  );
}
