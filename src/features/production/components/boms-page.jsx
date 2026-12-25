'use client';

import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import { EntityCellAction } from '@/components/erp/entity-cell-action';
import {
  EntityList,
  StatusLabel,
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
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { getEntityId, getEntityName, isEntityActive } from '@/lib/entity';
import { formatMoney } from '@/lib/format-values';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useProductField } from '@/hooks/use-filter-fields';
import { activeField, moneyField } from '@/lib/filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { useBomsListQuery } from '../api/queries';
import { useDeleteBomMutation } from '../api/mutations';
import { BomFormSheet, BomLinesSheet } from './bom-form-sheets';
import { RecordRow } from '@/components/erp/record-row';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const [linesOpen, setLinesOpen] = useState(false);
  const { mutate: remove, isPending } = useDeleteBomMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete recipe'));
    }
  });

  return (
    <>
      {editOpen ? <BomFormSheet bom={data} open={editOpen} onOpenChange={setEditOpen} /> : null}
      {linesOpen ? <BomLinesSheet bom={data} open={linesOpen} onOpenChange={setLinesOpen} /> : null}
      <EntityCellAction
        extraItems={[
          {
            label: 'Materials',
            icon: Icons.bom,
            onClick: () => setLinesOpen(true)
          }
        ]}
        onEdit={() => setEditOpen(true)}
        deletePending={isPending}
        onDelete={(close) =>
          remove(getEntityId(data), {
            onSuccess: () => {
              toast.success(`Deleted “${getEntityName(data)}”`);
              close();
            }
          })
        }
      />
    </>
  );
}

function BomsTable() {
  const fields = [useProductField(), moneyField('unitCost', 'Cost to make one'), activeField];
  const list = useListParams({ fields });
  const query = useBomsListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search recipes…'
      emptyMessage='No recipes found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Materials for one piece</TableHead>
            <TableHead className='text-right'>Cost to make</TableHead>
            <TableHead className='text-right'>Sells for</TableHead>
            <TableHead className='text-right'>Profit</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <RecordRow key={getEntityId(row)} entity='boms' id={row.id}>
              <TableCell>
                <RecordLink entity='boms' id={row.id}>
                  {row.item?.name ?? row.name}
                </RecordLink>
                <span className='text-muted-foreground block text-xs'>{row.code}</span>
              </TableCell>
              <TableCell className='max-w-[280px] truncate'>
                {(row.lines ?? []).map((line) => line.item?.name).join(', ') || 'No materials yet'}
              </TableCell>
              <TableCell className='text-right tabular-nums'>{formatMoney(row.unitCost)}</TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatMoney(row.salesPrice)}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatMoney(row.salesPrice - row.unitCost)}
              </TableCell>
              <TableCell>
                <StatusLabel active={isEntityActive(row)} />
              </TableCell>
              <TableCell>
                <CellAction data={row} />
              </TableCell>
            </RecordRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export default function BomsPage() {
  return (
    <PageContainer
      pageTitle='Recipes'
      pageDescription='What each product is made of, what it costs to make and what it earns.'
      pageHeaderAction={
        <FormSheetTrigger label='Add recipe'>
          {({ open, onOpenChange }) => <BomFormSheet open={open} onOpenChange={onOpenChange} />}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <BomsTable />
      </Suspense>
    </PageContainer>
  );
}
