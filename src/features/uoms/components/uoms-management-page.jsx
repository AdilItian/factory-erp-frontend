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
import { getEntityId, getEntityName, isEntityActive, mapToOptions } from '@/lib/entity';
import { activeField, choiceField } from '@/lib/filter-fields';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import { useUomConversionsQuery, useUomsListQuery } from '../api/queries';
import { useDeleteUomConversionMutation, useDeleteUomMutation } from '../api/mutations';
import { ConversionFormSheet, UomFormSheet } from './uom-form-sheets';

const UNIT_FIELDS = [
  choiceField('isWhole', 'Counted in', [
    { value: 'true', label: 'Whole numbers only' },
    { value: 'false', label: 'Parts allowed, such as 2.5' }
  ]),
  activeField
];

function UomsTable() {
  const list = useListParams({ fields: UNIT_FIELDS });
  const query = useLocalList(useUomsListQuery({}), list);

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search units…'
      emptyMessage='No units yet.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Symbol</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(query.data?.items ?? []).map((uom) => (
            <UomRow key={getEntityId(uom)} uom={uom} />
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

function ConversionsTable() {
  const { data: uoms = [] } = useUomsListQuery({});
  const units = mapToOptions(uoms, getEntityName);
  const list = useListParams({
    scope: 'conversions',
    fields: [choiceField('fromUomId', 'From unit', units), choiceField('toUomId', 'To unit', units)]
  });
  const query = useLocalList(useUomConversionsQuery(), list);

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search conversions…'
      emptyMessage='No conversions yet.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>From</TableHead>
            <TableHead>To</TableHead>
            <TableHead className='text-right'>Factor</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(query.data?.items ?? []).map((conversion) => (
            <ConversionRow key={getEntityId(conversion)} conversion={conversion} />
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

function UomRow({ uom }) {
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: deleteUom, isPending } = useDeleteUomMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete unit'));
    }
  });

  return (
    <TableRow>
      <TableCell className='text-xs font-semibold'>{uom.code}</TableCell>
      <TableCell className='font-medium'>{getEntityName(uom)}</TableCell>
      <TableCell className='text-muted-foreground'>{uom.symbol || '—'}</TableCell>
      <TableCell>
        <StatusLabel active={isEntityActive(uom)} />
      </TableCell>
      <TableCell>
        {editOpen ? <UomFormSheet uom={uom} open={editOpen} onOpenChange={setEditOpen} /> : null}
        <EntityCellAction
          onEdit={() => setEditOpen(true)}
          deletePending={isPending}
          onDelete={(close) =>
            deleteUom(getEntityId(uom), {
              onSuccess: () => {
                toast.success(`Deleted “${getEntityName(uom)}”`);
                close();
              }
            })
          }
        />
      </TableCell>
    </TableRow>
  );
}

function ConversionRow({ conversion }) {
  const { mutate: deleteConversion, isPending } = useDeleteUomConversionMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete conversion'));
    }
  });
  const fromLabel = conversion.fromUom?.code || conversion.fromUomId || 'From';
  const toLabel = conversion.toUom?.code || conversion.toUomId || 'To';

  return (
    <TableRow>
      <TableCell>{fromLabel}</TableCell>
      <TableCell>{toLabel}</TableCell>
      <TableCell className='text-right tabular-nums font-medium'>{conversion.factor}</TableCell>
      <TableCell>
        <EntityCellAction
          deletePending={isPending}
          onDelete={(close) =>
            deleteConversion(getEntityId(conversion), {
              onSuccess: () => {
                toast.success('Conversion deleted');
                close();
              }
            })
          }
        />
      </TableCell>
    </TableRow>
  );
}

export default function UomsManagementPage() {
  return (
    <PageContainer
      pageTitle='Units of measure'
      pageDescription='Base units and how they convert.'
      pageHeaderAction={
        <FormSheetTrigger label='Add unit'>
          {({ open, onOpenChange }) => <UomFormSheet open={open} onOpenChange={onOpenChange} />}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <div className='flex flex-col gap-8'>
          <UomsTable />
          <section id='conversions' className='scroll-mt-20'>
            <div className='mb-2 flex items-center justify-between'>
              <h2 className='text-lg font-semibold tracking-tight'>Conversions</h2>
              <FormSheetTrigger label='Add conversion'>
                {({ open, onOpenChange }) => (
                  <ConversionFormSheet open={open} onOpenChange={onOpenChange} />
                )}
              </FormSheetTrigger>
            </div>
            <ConversionsTable />
          </section>
        </div>
      </Suspense>
    </PageContainer>
  );
}
