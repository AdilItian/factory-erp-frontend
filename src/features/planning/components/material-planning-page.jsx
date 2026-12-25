'use client';

import { Suspense, useState } from 'react';
import { EntityList } from '@/components/erp/entity-list';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import PageContainer from '@/components/layout/page-container';
import { Checkbox } from '@/components/ui/checkbox';
import { ITEM_TYPE_OPTIONS } from '@/features/items/constants/item-form-config';
import { useSupplierField } from '@/hooks/use-filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import { choiceField, numberField } from '@/lib/filter-fields';
import { matchingRows } from '@/lib/list-rows';
import { formatQuantity, plural } from '@/lib/format-values';
import { useMaterialPlanQuery } from '../api/queries';
import { OrderMaterialsButton } from './order-materials-button';

const STATUS_OPTIONS = [
  { value: 'SHORT', label: 'Short' },
  { value: 'LOW', label: 'Running low' },
  { value: 'OK', label: 'Enough' }
];
const MATERIAL_TYPE_OPTIONS = ITEM_TYPE_OPTIONS.filter(({ value }) =>
  ['RAW_MATERIAL', 'PACKAGING', 'CONSUMABLE'].includes(value)
);
const URGENCY = ['SHORT', 'LOW', 'OK'];
const amount = (key) => (row) => formatQuantity(row[key], row.item?.uom);

const COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    className: 'min-w-32 whitespace-normal',
    render: (row) => (
      <RecordLink entity='items' id={row.itemId}>
        {row.item?.name}
      </RecordLink>
    )
  },
  {
    key: 'supplier',
    header: 'Supplier',
    className: 'min-w-28 whitespace-normal',
    render: (row) => row.supplier?.name ?? 'Not set'
  },
  { key: 'onHand', header: 'In stock', align: 'right', render: amount('onHand') },
  { key: 'reserved', header: 'Kept for jobs', align: 'right', render: amount('reserved') },
  { key: 'onOrder', header: 'On its way', align: 'right', render: amount('onOrder') },
  { key: 'projected', header: 'Will be left', align: 'right', render: amount('projected') },
  { key: 'reorderLevel', header: 'Keep at least', align: 'right', render: amount('reorderLevel') },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
  {
    key: 'suggestedQty',
    header: 'Suggested order',
    align: 'right',
    render: (row) => (row.suggestedQty ? amount('suggestedQty')(row) : '—')
  }
];

function selectColumn(isSelected, toggle) {
  return {
    key: 'select',
    header: 'Order',
    render: (row) =>
      row.suggestedQty > 0 && row.supplierId ? (
        <Checkbox
          checked={isSelected(row.itemId)}
          onCheckedChange={() => toggle(row.itemId)}
          aria-label={`Order ${row.item?.name}`}
        />
      ) : null
  };
}

function planRows(plan) {
  return plan
    .map((row) => ({ ...row, itemType: row.item?.type }))
    .toSorted((a, b) => URGENCY.indexOf(a.status) - URGENCY.indexOf(b.status));
}

function MaterialPlan() {
  const plan = useMaterialPlanQuery();
  const list = useListParams({
    fields: [
      choiceField('status', 'Status', STATUS_OPTIONS),
      useSupplierField(),
      choiceField('itemType', 'Item type', MATERIAL_TYPE_OPTIONS),
      numberField('suggestedQty', 'Suggested order')
    ]
  });
  const [skipped, setSkipped] = useState([]);
  const all = planRows(plan.data ?? []);
  const query = useLocalList({ ...plan, data: plan.data && all }, list);
  const toOrder = matchingRows(all, list.filters).filter(
    (row) => row.suggestedQty > 0 && row.supplierId && !skipped.includes(row.itemId)
  );

  const toggle = (itemId) =>
    setSkipped((ids) =>
      ids.includes(itemId) ? ids.filter((id) => id !== itemId) : [...ids, itemId]
    );

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Material or supplier…'
      emptyMessage='No materials yet.'
      toolbar={
        <div className='ml-auto'>
          <OrderMaterialsButton
            lines={toOrder.map((row) => ({ itemId: row.itemId, quantity: row.suggestedQty }))}
          >
            {toOrder.length ? `Order ${plural(toOrder.length, 'material')}` : 'Nothing to order'}
          </OrderMaterialsButton>
        </div>
      }
    >
      <div>
        <RecordTable
          columns={[selectColumn((id) => !skipped.includes(id), toggle), ...COLUMNS]}
          rows={query.data?.items}
        />
      </div>
    </EntityList>
  );
}

export default function MaterialPlanningPage() {
  return (
    <PageContainer
      pageTitle='Material planning'
      pageDescription='What you have, what jobs need, what is on its way, and what to order next.'
    >
      <Suspense>
        <MaterialPlan />
      </Suspense>
    </PageContainer>
  );
}
