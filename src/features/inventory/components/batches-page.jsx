'use client';

import { useItemField, useSupplierField } from '@/hooks/use-filter-fields';
import { choiceField, dateField, yesField } from '@/lib/filter-fields';
import { ITEM_TYPE_OPTIONS } from '@/features/items/constants/item-form-config';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { formatDay, formatMoney, formatQuantity } from '@/lib/format-values';
import { useBatchesQuery } from '../api/queries';
import { BATCH_ENTITIES, BATCH_SOURCE_OPTIONS } from '../constants/batch-sources';

const COLUMNS = [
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
    key: 'item',
    header: 'Item',
    render: (row) => (
      <RecordLink entity='items' id={row.itemId}>
        {row.item?.name}
      </RecordLink>
    )
  },
  {
    key: 'source',
    header: 'Came from',
    render: (row) => (
      <>
        {row.supplier?.name ?? (row.sourceType === 'WORK_ORDER' ? 'Made here' : 'Opening stock')}
        {row.sourceCode ? (
          <span className='block text-xs'>
            <RecordLink entity={BATCH_ENTITIES[row.sourceType]} id={row.sourceId}>
              {row.sourceCode}
            </RecordLink>
          </span>
        ) : null}
      </>
    )
  },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.receivedAt) },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    render: (row) => formatQuantity(row.quantity, row.item?.uom)
  },
  {
    key: 'remaining',
    header: 'Still in stock',
    align: 'right',
    render: (row) => formatQuantity(row.remaining, row.item?.uom)
  },
  {
    key: 'value',
    header: 'Value left',
    align: 'right',
    render: (row) => formatMoney(row.remaining * row.unitCost)
  }
];

export default function BatchesPage() {
  const fields = [
    choiceField('sourceType', 'Came from', BATCH_SOURCE_OPTIONS),
    yesField('inStock', 'Only batches still in stock'),
    choiceField('itemType', 'Item type', ITEM_TYPE_OPTIONS),
    useItemField(),
    useSupplierField(),
    dateField('receivedAt', 'Received')
  ];
  return (
    <PageContainer
      pageTitle='Batches'
      pageDescription='Every lot of material received and every lot of goods made. Open one to trace it from supplier to customer.'
    >
      <RecordList
        fields={fields}
        useRows={useBatchesQuery}
        columns={COLUMNS}
        searchPlaceholder='Batch, item, supplier or order…'
        emptyMessage='No batches yet.'
      />
    </PageContainer>
  );
}
