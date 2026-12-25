'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { useCatalog } from '@/hooks/use-catalog';
import { sumBy } from '@/lib/collections';
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatUnitPrice,
  plural
} from '@/lib/format-values';
import { usePurchaseOrdersListQuery, useSupplierQuery } from '../api/queries';
import { SupplierFormSheet } from './supplier-form-sheet';

const ORDER_COLUMNS = [
  {
    key: 'code',
    header: 'Order',
    render: (row) => (
      <RecordLink entity='purchaseOrders' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'orderDate', header: 'Ordered', render: (row) => formatDay(row.orderDate) },
  { key: 'expectedDate', header: 'Expected', render: (row) => formatDay(row.expectedDate) },
  { key: 'total', header: 'Value', align: 'right', render: (row) => formatMoney(row.total) },
  {
    key: 'due',
    header: 'Still to pay',
    align: 'right',
    render: (row) => formatMoney(Math.max(0, row.due))
  },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

const MATERIAL_COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (row) => (
      <RecordLink entity='items' id={row.id}>
        {row.name}
      </RecordLink>
    )
  },
  {
    key: 'price',
    header: 'Buying price',
    align: 'right',
    render: (row) => formatUnitPrice(row.purchasePrice)
  },
  {
    key: 'onHand',
    header: 'In stock',
    align: 'right',
    render: (row) => formatQuantity(row.onHand, row.uom)
  },
  {
    key: 'lead',
    header: 'Arrives in',
    align: 'right',
    render: (row) => plural(row.leadTimeDays ?? 0, 'day')
  }
];

export default function SupplierDetailPage({ id }) {
  const query = useSupplierQuery(id);
  const { data: orders } = usePurchaseOrdersListQuery({ supplierId: id, limit: 100 });
  const { materials } = useCatalog();
  const orderRows = orders?.items ?? [];
  const supplied = materials.filter((item) => item.supplierId === id);

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/purchasing/suppliers'
      backLabel='All suppliers'
      facts={(supplier) => [
        { label: 'Contact', value: supplier.contactName || '—', hint: supplier.phone },
        { label: 'City', value: supplier.city || '—' },
        { label: 'Pay within', value: plural(supplier.creditDays ?? 0, 'day') },
        { label: 'Orders', value: orderRows.length },
        { label: 'Bought so far', value: formatMoney(sumBy(orderRows, 'receivedValue')) },
        { label: 'Still to pay', value: formatMoney(sumBy(orderRows, 'due')) }
      ]}
      header={(supplier) => ({
        title: supplier.name,
        description: supplier.code,
        actions: (
          <FormSheetTrigger label='Edit' icon='edit' variant='outline'>
            {(sheet) => <SupplierFormSheet supplier={supplier} {...sheet} />}
          </FormSheetTrigger>
        )
      })}
    >
      {() => (
        <>
          <Panel title='Materials they supply'>
            <RecordTable
              columns={MATERIAL_COLUMNS}
              rows={supplied}
              emptyMessage='Set this supplier on an item to see it here.'
            />
          </Panel>
          <Panel title='Purchase orders'>
            <RecordTable
              entity='purchaseOrders'
              columns={ORDER_COLUMNS}
              rows={orderRows}
              emptyMessage='No orders yet.'
            />
          </Panel>
        </>
      )}
    </DetailPage>
  );
}
