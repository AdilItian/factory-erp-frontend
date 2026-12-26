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
import { StatusBadge } from '@/components/erp/status-badge';
import { LinkButton } from '@/components/ui/link-button';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import {
  codeNameLabel,
  formatEntityDate,
  formatEnumLabel,
  getEntityId,
  getEntityName
} from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useLocationField } from '@/hooks/use-filter-fields';
import { choiceField, dateField, moneyField } from '@/lib/filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { usePosSalesListQuery } from '../api/queries';
import { useVoidPosSaleMutation } from '../api/mutations';
import { formatMoney } from '@/lib/format-values';
import { printPosReceipt } from '../utils/print-receipt';
import { PosReturnFormSheet } from './pos-return-form-sheets';

function lineSummary(lines = []) {
  if (!lines.length) return '—';
  return lines
    .map((line) => `${line.quantity}× ${getEntityName(line.item, line.itemId)}`)
    .join(', ');
}

function CellAction({ data }) {
  const [returnOpen, setReturnOpen] = useState(false);
  const { mutate: voidSale, isPending } = useVoidPosSaleMutation({
    onSuccess: () => toast.success('Sale voided'),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to void sale'));
    }
  });
  const canVoid = data.status === 'COMPLETED';
  const canReturn = data.status === 'COMPLETED';

  return (
    <>
      {returnOpen ? (
        <PosReturnFormSheet
          saleId={getEntityId(data)}
          open={returnOpen}
          onOpenChange={setReturnOpen}
        />
      ) : null}
      <EntityCellAction
        deletePending={isPending}
        onDelete={
          canVoid
            ? (close) =>
                voidSale(getEntityId(data), {
                  onSuccess: () => close()
                })
            : undefined
        }
        extraItems={[
          {
            label: 'Print receipt',
            icon: Icons.print,
            onClick: () => {
              const ok = printPosReceipt(data);
              if (!ok) toast.error('Allow pop-ups to print the receipt');
            }
          },
          ...(canReturn
            ? [
                {
                  label: 'Return / refund',
                  icon: Icons.refund,
                  onClick: () => setReturnOpen(true)
                }
              ]
            : [])
        ]}
      />
    </>
  );
}

const SALE_STATUS_OPTIONS = [
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'VOIDED', label: 'Voided' }
];
const PAID_BY_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Card' }
];

function PosSalesTable() {
  const fields = [
    choiceField('status', 'Sale status', SALE_STATUS_OPTIONS),
    useLocationField('Outlet'),
    choiceField('paymentMethod', 'Paid by', PAID_BY_OPTIONS),
    dateField('soldAt', 'Sale date'),
    moneyField('total', 'Sale total')
  ];
  const list = useListParams({ fields });
  const query = usePosSalesListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Sale number or item…'
      emptyMessage='No outlet sales yet.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Sale</TableHead>
            <TableHead>Outlet</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Pay</TableHead>
            <TableHead className='text-right'>Total</TableHead>
            <TableHead>When</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={getEntityId(row)}>
              <TableCell className='font-medium'>{row.code}</TableCell>
              <TableCell>{row.location ? codeNameLabel(row.location) : '—'}</TableCell>
              <TableCell className='max-w-[220px] truncate text-sm'>
                {lineSummary(row.lines)}
              </TableCell>
              <TableCell>{formatEnumLabel(row.paymentMethod)}</TableCell>
              <TableCell className='text-right tabular-nums'>{formatMoney(row.total)}</TableCell>
              <TableCell>{formatEntityDate(row.soldAt)}</TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell>
                <CellAction data={row} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export default function PosSalesPage() {
  return (
    <PageContainer
      pageTitle='Outlet sales'
      pageDescription='Completed outlet register sales. Void a sale if it was rung up in error.'
      pageHeaderAction={
        <div className='flex flex-wrap gap-2'>
          <LinkButton variant='outline' href='/dashboard/sales/pos/returns'>
            <Icons.refund className='mr-2 size-4' />
            Returns
          </LinkButton>
          <LinkButton href='/dashboard/sales/pos'>
            <Icons.pos className='mr-2 size-4' />
            Open POS
          </LinkButton>
        </div>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <PosSalesTable />
      </Suspense>
    </PageContainer>
  );
}
