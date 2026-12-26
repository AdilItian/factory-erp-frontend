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
import { RecordLink } from '@/components/erp/record-link';
import { StatusBadge } from '@/components/erp/status-badge';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { formatDay, formatMoney } from '@/lib/format-values';
import { getEntityId, getEntityName } from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useSupplierField } from '@/hooks/use-filter-fields';
import { choiceField, dateField, dueDateField, moneyField } from '@/lib/filter-fields';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { useListParams } from '@/hooks/use-list-params';
import { usePurchaseOrdersListQuery } from '../api/queries';
import {
  useDeletePurchaseOrderMutation,
  useSetPurchaseOrderStatusMutation
} from '../api/mutations';
import {
  PURCHASE_ORDER_STATUS_OPTIONS,
  nextPurchaseOrderStatus
} from '../constants/purchase-order-form-config';
import { PurchaseOrderFormSheet, PurchaseOrderLinesSheet } from './purchase-order-form-sheets';
import { RecordRow } from '@/components/erp/record-row';
import { PurchaseOrdersBoard } from './purchase-orders-board';
import { lineSummary } from '@/lib/line-summary';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const [linesOpen, setLinesOpen] = useState(false);
  const next = nextPurchaseOrderStatus(data.status);
  const { mutate: remove, isPending } = useDeletePurchaseOrderMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete PO'));
    }
  });
  const { mutate: setStatus } = useSetPurchaseOrderStatusMutation({
    onSuccess: (_res, variables) => {
      toast.success(`PO marked ${variables.status.toLowerCase()}`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update PO'));
    }
  });

  return (
    <>
      {editOpen ? (
        <PurchaseOrderFormSheet order={data} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      {linesOpen ? (
        <PurchaseOrderLinesSheet order={data} open={linesOpen} onOpenChange={setLinesOpen} />
      ) : null}
      <EntityCellAction
        extraItems={[
          {
            label: 'Materials on order',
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

function PurchaseOrdersTable() {
  const canEdit = useCan()('purchasing.order');
  const fields = [
    choiceField('status', 'Order status', PURCHASE_ORDER_STATUS_OPTIONS),
    useSupplierField(),
    dueDateField('expectedDate', 'Expected date'),
    dateField('orderDate', 'Order date'),
    moneyField('total', 'Order value')
  ];
  const list = useListParams({ fields });
  const query = usePurchaseOrdersListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      board={<PurchaseOrdersBoard list={list} />}
      searchPlaceholder='Search purchase orders…'
      emptyMessage='No purchase orders found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Materials</TableHead>
            <TableHead>Expected</TableHead>
            <TableHead className='text-right'>Value</TableHead>
            <TableHead className='text-right'>Still to pay</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <RecordRow key={getEntityId(row)} entity='purchaseOrders' id={row.id}>
              <TableCell>
                <RecordLink entity='purchaseOrders' id={row.id}>
                  {row.code}
                </RecordLink>
              </TableCell>
              <TableCell>{row.supplier?.name ?? '—'}</TableCell>
              <TableCell className='max-w-[260px] truncate'>{lineSummary(row.lines)}</TableCell>
              <TableCell>{formatDay(row.expectedDate)}</TableCell>
              <TableCell className='text-right tabular-nums'>{formatMoney(row.total)}</TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatMoney(Math.max(0, row.due))}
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

export default function PurchaseOrdersPage() {
  const can = useCan();
  return (
    <PageContainer
      pageTitle='Purchase orders'
      pageDescription='Materials bought from suppliers. Open an order to receive goods or record a payment.'
      pageHeaderAction={
        can('purchasing.order') ? (
          <FormSheetTrigger label='Add PO'>
            {({ open, onOpenChange }) => (
              <PurchaseOrderFormSheet open={open} onOpenChange={onOpenChange} />
            )}
          </FormSheetTrigger>
        ) : null
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <PurchaseOrdersTable />
      </Suspense>
    </PageContainer>
  );
}
