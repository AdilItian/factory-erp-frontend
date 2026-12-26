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
import { codeNameLabel, getEntityId, getEntityName, isEntityActive } from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useProductField } from '@/hooks/use-filter-fields';
import { activeField } from '@/lib/filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { useBomTemplatesListQuery } from '../api/queries';
import { useDeleteBomTemplateMutation } from '../api/mutations';
import { formatBomLine } from '../utils/bom-label';
import { BomTemplateFormSheet } from './bom-template-form-sheets';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: remove, isPending } = useDeleteBomTemplateMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete template'));
    }
  });

  return (
    <>
      {editOpen ? (
        <BomTemplateFormSheet template={data} open={editOpen} onOpenChange={setEditOpen} />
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

function BomTemplatesTable() {
  const fields = [useProductField(), activeField];
  const list = useListParams({ fields });
  const query = useBomTemplatesListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search recipe templates…'
      emptyMessage='No recipe templates found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Template</TableHead>
            <TableHead>Finished good</TableHead>
            <TableHead>Per</TableHead>
            <TableHead>Components</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={getEntityId(row)}>
              <TableCell>
                <p className='font-medium'>{getEntityName(row)}</p>
                <p className='text-muted-foreground text-xs'>{row.code}</p>
              </TableCell>
              <TableCell>{row.item ? codeNameLabel(row.item) : '—'}</TableCell>
              <TableCell className='tabular-nums'>{row.baseQty || '1'} pc</TableCell>
              <TableCell>
                {(row.lines ?? []).length === 0 ? (
                  <span className='text-muted-foreground text-sm'>No components yet</span>
                ) : (
                  <ul className='space-y-0.5 text-sm'>
                    {(row.lines ?? []).map((line) => (
                      <li key={line.id}>{formatBomLine(line)}</li>
                    ))}
                  </ul>
                )}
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

export default function BomTemplatesPage() {
  return (
    <PageContainer
      pageTitle='Recipe templates'
      pageDescription='Configure per-piece recipes once. When you create a recipe, pick a template and finished quantity — components prefill scaled.'
      pageHeaderAction={
        <FormSheetTrigger label='Add template'>
          {({ open, onOpenChange }) => (
            <BomTemplateFormSheet open={open} onOpenChange={onOpenChange} />
          )}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <BomTemplatesTable />
      </Suspense>
    </PageContainer>
  );
}
