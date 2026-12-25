'use client';

import { Suspense } from 'react';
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
import { RecordLink } from '@/components/erp/record-link';
import { formatMoney, formatQuantity } from '@/lib/format-values';
import {
  formatEnumLabel,
  getEntityId,
  getEntityName,
  isEntityActive,
  mapToOptions
} from '@/lib/entity';
import { useSupplierField } from '@/hooks/use-filter-fields';
import { activeField, choiceField, moneyField, yesField } from '@/lib/filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { useItemCategoriesQuery, useItemsListQuery } from '../api/queries';
import { ITEM_TYPE_OPTIONS, TRACKING_OPTIONS } from '../constants/item-form-config';
import { ItemCellAction, ItemFormSheet } from './item-form-sheets';
import { RecordRow } from '@/components/erp/record-row';

function ItemsTable() {
  const { data: categories = [] } = useItemCategoriesQuery({});
  const fields = [
    choiceField('type', 'Item type', ITEM_TYPE_OPTIONS),
    choiceField('categoryId', 'Category', mapToOptions(categories, getEntityName)),
    useSupplierField(),
    yesField('isLow', 'Only items running low'),
    moneyField('stockValue', 'Stock value'),
    choiceField('tracking', 'Tracked by', TRACKING_OPTIONS),
    activeField
  ];
  const list = useListParams({ fields });
  const query = useItemsListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search SKU, name, or barcode…'
      emptyMessage='No items found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className='text-right'>In stock</TableHead>
            <TableHead className='text-right'>Stock value</TableHead>
            <TableHead className='text-right'>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <RecordRow key={getEntityId(item)} entity='items' id={item.id}>
              <TableCell>
                <RecordLink entity='items' id={item.id}>
                  {item.name}
                </RecordLink>
                <span className='text-muted-foreground block text-xs'>{item.code}</span>
              </TableCell>
              <TableCell>{item.category?.name ?? '—'}</TableCell>
              <TableCell>{formatEnumLabel(item.type)}</TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatQuantity(item.onHand, item.uom)}
                {item.isLow ? (
                  <span className='text-warning block text-xs font-medium'>Running low</span>
                ) : null}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatMoney(item.stockValue)}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatMoney(item.salesPrice || item.purchasePrice)}
              </TableCell>
              <TableCell>
                <StatusLabel active={isEntityActive(item)} />
              </TableCell>
              <TableCell>
                <ItemCellAction data={item} />
              </TableCell>
            </RecordRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export default function ItemsManagementPage() {
  return (
    <PageContainer
      pageTitle='Items'
      pageDescription='Everything the factory buys, makes and sells: fabric, trims, packaging and finished products of any kind.'
      pageHeaderAction={
        <FormSheetTrigger label='Add item'>
          {({ open, onOpenChange }) => <ItemFormSheet open={open} onOpenChange={onOpenChange} />}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <ItemsTable />
      </Suspense>
    </PageContainer>
  );
}
