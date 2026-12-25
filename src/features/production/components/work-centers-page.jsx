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
import PageContainer from '@/components/layout/page-container';
import {
  codeNameLabel,
  formatEnumLabel,
  getEntityId,
  getEntityName,
  isEntityActive
} from '@/lib/entity';
import { formatMoney, formatNumber } from '@/lib/format-values';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useLocationField } from '@/hooks/use-filter-fields';
import { activeField, choiceField, numberField } from '@/lib/filter-fields';
import { WORK_CENTER_TYPE_OPTIONS } from '../constants/work-center-form-config';
import { useListParams } from '@/hooks/use-list-params';
import { useWorkCentersListQuery } from '../api/queries';
import { useDeleteWorkCenterMutation } from '../api/mutations';
import { WorkCenterFormSheet } from './work-center-form-sheet';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: remove, isPending } = useDeleteWorkCenterMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete station'));
    }
  });

  return (
    <>
      {editOpen ? (
        <WorkCenterFormSheet workCenter={data} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      <EntityCellAction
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

function WorkCentersTable() {
  const fields = [
    choiceField('type', 'Kind of work', WORK_CENTER_TYPE_OPTIONS),
    useLocationField(),
    numberField('capacityPerDay', 'Pieces per day'),
    activeField
  ];
  const list = useListParams({ fields });
  const query = useWorkCentersListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search stations…'
      emptyMessage='No stations found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Code / name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className='text-right'>Pieces per day</TableHead>
            <TableHead className='text-right'>Labour cost per piece</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={getEntityId(row)}>
              <TableCell className='font-medium'>{codeNameLabel(row)}</TableCell>
              <TableCell>{formatEnumLabel(row.type)}</TableCell>
              <TableCell className='text-muted-foreground'>
                {row.location ? codeNameLabel(row.location) : '—'}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatNumber(row.capacityPerDay)}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatMoney(row.costPerUnit)}
              </TableCell>
              <TableCell>
                <StatusLabel active={isEntityActive(row)} />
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

export default function WorkCentersPage() {
  return (
    <PageContainer
      pageTitle='Stations'
      pageDescription='The places on the floor that products pass through, with daily capacity and labour cost.'
      pageHeaderAction={
        <FormSheetTrigger label='Add station'>
          {({ open, onOpenChange }) => (
            <WorkCenterFormSheet open={open} onOpenChange={onOpenChange} />
          )}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <WorkCentersTable />
      </Suspense>
    </PageContainer>
  );
}
