'use client';

import { useItemField, useStoreField } from '@/hooks/use-filter-fields';
import { choiceField, moneyField } from '@/lib/filter-fields';
import { ITEM_TYPE_OPTIONS } from '@/features/items/constants/item-form-config';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { formatMoney, formatQuantity } from '@/lib/format-values';
import { useOnHandQuery } from '../api/queries';
import { AdjustmentSheet, OpeningStockSheet } from './inventory-form-sheets';

const WITH_STOCK = { nonZeroOnly: true };

const COLUMNS = [
  {
    key: 'item',
    header: 'Item',
    render: (row) => (
      <>
        <RecordLink entity='items' id={row.itemId}>
          {row.item?.name}
        </RecordLink>
        <span className='text-muted-foreground block text-xs'>{row.item?.code}</span>
      </>
    )
  },
  { key: 'store', header: 'Store', render: (row) => row.store?.name ?? '—' },
  {
    key: 'batch',
    header: 'Batch',
    render: (row) => (
      <RecordLink entity='batches' id={row.batch?.id}>
        {row.batch?.code ?? '—'}
      </RecordLink>
    )
  },
  {
    key: 'quantity',
    header: 'In stock',
    align: 'right',
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  },
  { key: 'value', header: 'Value', align: 'right', render: (row) => formatMoney(row.value) }
];

export default function InventoryOnHandPage() {
  const fields = [
    useStoreField(),
    choiceField('itemType', 'Item type', ITEM_TYPE_OPTIONS),
    useItemField(),
    moneyField('value', 'Stock value')
  ];

  return (
    <PageContainer
      pageTitle='Stock on hand'
      pageDescription='What is in each store right now, batch by batch, and what it is worth.'
      pageHeaderAction={
        <>
          <FormSheetTrigger label='Opening stock'>
            {(sheet) => <OpeningStockSheet {...sheet} />}
          </FormSheetTrigger>
          <FormSheetTrigger label='Correct a count'>
            {(sheet) => <AdjustmentSheet {...sheet} />}
          </FormSheetTrigger>
        </>
      }
    >
      <RecordList
        fields={fields}
        useRows={useOnHandQuery}
        fixedFilters={WITH_STOCK}
        columns={COLUMNS}
        searchPlaceholder='Item, store or batch…'
        emptyMessage='No stock here.'
      />
    </PageContainer>
  );
}
