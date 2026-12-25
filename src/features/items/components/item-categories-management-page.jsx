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
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import {
  codeNameLabel,
  getEntityId,
  getEntityName,
  isEntityActive,
  mapToOptions
} from '@/lib/entity';
import { activeField, choiceField } from '@/lib/filter-fields';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useItemCategoriesQuery } from '../api/queries';
import { useDeleteItemCategoryMutation } from '../api/mutations';
import { CategoryFormSheet } from './item-form-sheets';

function CategoriesTable() {
  const all = useItemCategoriesQuery();
  const parentIds = new Set((all.data ?? []).map((category) => category.parentId));
  const parents = (all.data ?? []).filter((category) => parentIds.has(category.id));
  const fields = [
    choiceField('parentId', 'Belongs to', mapToOptions(parents, getEntityName)),
    activeField
  ];
  const list = useListParams({ fields });
  const query = useLocalList(all, list);
  const categories = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search categories…'
      emptyMessage='No categories yet.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Code / name</TableHead>
            <TableHead>Parent</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <CategoryRow key={getEntityId(category)} category={category} />
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

function CategoryRow({ category }) {
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: deleteCategory, isPending } = useDeleteItemCategoryMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete category'));
    }
  });

  return (
    <TableRow>
      <TableCell className='font-medium'>{codeNameLabel(category)}</TableCell>
      <TableCell className='text-muted-foreground'>
        {category.parent?.name || 'Top level'}
      </TableCell>
      <TableCell>
        <StatusLabel active={isEntityActive(category)} />
      </TableCell>
      <TableCell>
        {editOpen ? (
          <CategoryFormSheet category={category} open={editOpen} onOpenChange={setEditOpen} />
        ) : null}
        <EntityCellAction
          onEdit={() => setEditOpen(true)}
          deletePending={isPending}
          onDelete={(close) =>
            deleteCategory(getEntityId(category), {
              onSuccess: () => {
                toast.success(`Deleted “${getEntityName(category)}”`);
                close();
              }
            })
          }
        />
      </TableCell>
    </TableRow>
  );
}

export default function ItemCategoriesManagementPage() {
  return (
    <PageContainer
      pageTitle='Item categories'
      pageDescription='Group items and optionally attach an attribute set.'
      pageHeaderAction={
        <FormSheetTrigger label='Add category'>
          {({ open, onOpenChange }) => (
            <CategoryFormSheet open={open} onOpenChange={onOpenChange} />
          )}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <CategoriesTable />
      </Suspense>
    </PageContainer>
  );
}
