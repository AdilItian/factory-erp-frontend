'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { LinkButton } from '@/components/ui/link-button';
import { useBatchesQuery, useLedgerQuery } from '@/features/inventory/api/queries';
import {
  MOVEMENT_ENTITIES,
  MOVEMENT_TYPES
} from '@/features/inventory/constants/inventory-form-config';
import { OrderMaterialsButton } from '@/features/planning/components/order-materials-button';
import { formatEnumLabel } from '@/lib/entity';
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatTime,
  formatUnitPrice,
  plural
} from '@/lib/format-values';
import { isProduct } from '@/lib/item-types';
import { useItemQuery } from '../api/queries';
import { ItemFormSheet } from './item-form-sheets';

const BATCH_COLUMNS = [
  {
    key: 'code',
    header: 'Batch',
    render: (row) => (
      <RecordLink entity='batches' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  {
    key: 'source',
    header: 'Came from',
    render: (row) => row.supplier?.name ?? row.sourceCode ?? 'Opening stock'
  },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.receivedAt) },
  {
    key: 'remaining',
    header: 'In stock',
    align: 'right',
    render: (row) => formatQuantity(row.remaining, row.item?.uom)
  }
];

const MOVEMENT_COLUMNS = [
  { key: 'at', header: 'When', render: (row) => formatTime(row.postedAt) },
  {
    key: 'type',
    header: 'What happened',
    render: (row) => MOVEMENT_TYPES[row.movementType] ?? row.movementType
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
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  }
];

const USED_IN_COLUMNS = [
  {
    key: 'recipe',
    header: 'Product',
    render: (row) => (
      <RecordLink entity='boms' id={row.id}>
        {row.item?.name ?? row.name}
      </RecordLink>
    )
  },
  { key: 'code', header: 'Recipe' }
];

function materialFacts(item) {
  return [
    {
      label: 'In stock',
      value: formatQuantity(item.plan.onHand, item.uom),
      hint: formatMoney(item.stockValue)
    },
    { label: 'Kept for jobs', value: formatQuantity(item.plan.reserved, item.uom) },
    { label: 'On its way', value: formatQuantity(item.plan.onOrder, item.uom) },
    {
      label: 'Keep at least',
      value: formatQuantity(item.reorderLevel ?? 0, item.uom),
      hint: item.isLow ? 'Running low' : null,
      tone: item.isLow ? 'bad' : undefined
    },
    {
      label: 'Buying price',
      value: formatUnitPrice(item.purchasePrice),
      hint: item.uom ? `per ${item.uom.name.toLowerCase()}` : null
    },
    {
      label: 'Supplier',
      value: (
        <RecordLink entity='suppliers' id={item.supplier?.id}>
          {item.supplier?.name ?? 'Not set'}
        </RecordLink>
      ),
      hint: item.leadTimeDays ? `Arrives in ${plural(item.leadTimeDays, 'day')}` : null
    }
  ];
}

function productFacts(item) {
  return [
    {
      label: 'In stock',
      value: formatQuantity(item.onHand, item.uom),
      hint: formatMoney(item.stockValue)
    },
    { label: 'Category', value: item.category?.name ?? '—' },
    { label: 'Wholesale price', value: formatMoney(item.salesPrice) },
    { label: 'Outlet price', value: formatMoney(item.retailPrice) },
    {
      label: 'Recipe',
      value: (
        <RecordLink entity='boms' id={item.recipe?.id}>
          {item.recipe?.code ?? 'Not added yet'}
        </RecordLink>
      )
    },
    { label: 'Barcode', value: item.barcode || '—' }
  ];
}

function ItemActions({ item }) {
  const suggested = item.plan?.suggestedQty ?? 0;
  return (
    <>
      <FormSheetTrigger label='Edit' icon='edit' variant='outline'>
        {(sheet) => <ItemFormSheet item={item} {...sheet} />}
      </FormSheetTrigger>
      {item.recipe ? (
        <LinkButton href={`/dashboard/production/planning?item=${item.id}`}>
          Can we make more?
        </LinkButton>
      ) : null}
      {suggested > 0 ? (
        <OrderMaterialsButton lines={[{ itemId: item.id, quantity: suggested }]}>
          Order {formatQuantity(suggested, item.uom)}
        </OrderMaterialsButton>
      ) : null}
    </>
  );
}

export default function ItemDetailPage({ id }) {
  const query = useItemQuery(id);
  const { data: batches } = useBatchesQuery({ itemId: id, limit: 100 });
  const { data: movements } = useLedgerQuery({ itemId: id, limit: 15 });
  const inStock = (batches?.items ?? []).filter((batch) => batch.remaining > 0);

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/items'
      backLabel='All items'
      facts={(item) => (isProduct(item) || !item.plan ? productFacts(item) : materialFacts(item))}
      entity='items'
      header={(item) => ({
        title: item.name,
        description: `${item.code}, ${formatEnumLabel(item.type).toLowerCase()}`,
        actions: <ItemActions item={item} />
      })}
    >
      {(item) => (
        <>
          {item.usedIn?.length ? (
            <Panel title='Used in these products'>
              <RecordTable columns={USED_IN_COLUMNS} rows={item.usedIn} />
            </Panel>
          ) : null}
          <div className='grid items-start gap-5 2xl:grid-cols-2'>
            <Panel title='Batches in stock'>
              <RecordTable
                entity='batches'
                columns={BATCH_COLUMNS}
                rows={inStock}
                emptyMessage='None in stock.'
              />
            </Panel>
            <Panel
              title='Latest movements'
              action={
                <LinkButton
                  variant='ghost'
                  size='sm'
                  href={`/dashboard/inventory/ledger?q=${encodeURIComponent(item.code)}`}
                >
                  See all
                </LinkButton>
              }
            >
              <RecordTable
                columns={MOVEMENT_COLUMNS}
                rows={movements?.items}
                emptyMessage='No movements yet.'
              />
            </Panel>
          </div>
        </>
      )}
    </DetailPage>
  );
}
