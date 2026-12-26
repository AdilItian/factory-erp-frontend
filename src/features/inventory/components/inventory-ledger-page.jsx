'use client';

import { useItemField, useStoreField } from '@/hooks/use-filter-fields';
import { choiceField, dateField } from '@/lib/filter-fields';
import { ITEM_TYPE_OPTIONS } from '@/features/items/constants/item-form-config';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { formatMoney, formatQuantity, formatTime } from '@/lib/format-values';
import { cn } from '@/lib/utils';
import { useLedgerQuery } from '../api/queries';
import {
  MOVEMENT_ENTITIES,
  MOVEMENT_TYPE_OPTIONS,
  MOVEMENT_TYPES
} from '../constants/inventory-form-config';

const COLUMNS = [
  { key: 'when', header: 'When', render: (row) => formatTime(row.postedAt) },
  {
    key: 'type',
    header: 'What happened',
    className: 'min-w-28 whitespace-normal',
    render: (row) => MOVEMENT_TYPES[row.movementType] ?? row.movementType
  },
  {
    key: 'item',
    header: 'Item',
    className: 'min-w-32 whitespace-normal',
    render: (row) => (
      <RecordLink entity='items' id={row.itemId}>
        {row.item?.name}
      </RecordLink>
    )
  },
  {
    key: 'store',
    header: 'Store',
    className: 'min-w-28 whitespace-normal',
    render: (row) => row.store?.name ?? '—'
  },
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
    key: 'ref',
    header: 'Because of',
    render: (row) => (
      <RecordLink entity={MOVEMENT_ENTITIES[row.refType]} id={row.refId}>
        {row.refCode ?? '—'}
      </RecordLink>
    )
  },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (row) => (
      <span className={cn('font-medium', row.quantity > 0 && 'text-success')}>
        {row.quantity > 0 ? '+' : ''}
        {formatQuantity(row.quantity, row.item?.uom)}
      </span>
    )
  },
  { key: 'value', header: 'Value', align: 'right', render: (row) => formatMoney(row.value) }
];

export default function InventoryLedgerPage() {
  const fields = [
    choiceField('movementType', 'What happened', MOVEMENT_TYPE_OPTIONS),
    dateField('at', 'Date'),
    useStoreField(),
    choiceField('itemType', 'Item type', ITEM_TYPE_OPTIONS),
    useItemField()
  ];

  return (
    <PageContainer
      pageTitle='Stock movements'
      pageDescription='Every time stock came in, went out or changed place, newest first. Entries are never edited or removed.'
    >
      <RecordList
        fields={fields}
        useRows={useLedgerQuery}
        columns={COLUMNS}
        searchPlaceholder='Item, batch, store or order number…'
        emptyMessage='No stock has moved yet.'
      />
    </PageContainer>
  );
}
