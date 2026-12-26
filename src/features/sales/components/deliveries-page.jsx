'use client';

import { useCustomerField } from '@/hooks/use-filter-fields';
import { dateField } from '@/lib/filter-fields';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { formatDay, formatNumber } from '@/lib/format-values';
import { useDeliveriesListQuery } from '../api/queries';

const COLUMNS = [
  { key: 'code', header: 'Delivery note', className: 'font-medium' },
  { key: 'date', header: 'Date', render: (row) => formatDay(row.date) },
  {
    key: 'customer',
    header: 'Customer',
    render: (row) => (
      <RecordLink entity='customers' id={row.customerId}>
        {row.customer?.name}
      </RecordLink>
    )
  },
  {
    key: 'order',
    header: 'Order',
    render: (row) => (
      <RecordLink entity='salesOrders' id={row.salesOrderId}>
        {row.salesOrder?.code}
      </RecordLink>
    )
  },
  {
    key: 'goods',
    header: 'Goods',
    className: 'max-w-72 truncate',
    render: (row) =>
      row.lines.map((line) => `${formatNumber(line.quantity)} ${line.item?.name ?? ''}`).join(', ')
  },
  { key: 'vehicleNo', header: 'Vehicle' },
  { key: 'driverName', header: 'Driver' }
];

export default function DeliveriesPage() {
  const fields = [useCustomerField(), dateField('date', 'Delivery date')];
  return (
    <PageContainer
      pageTitle='Deliveries'
      pageDescription='Goods that left for customers. Record a delivery from its sales order.'
    >
      <RecordList
        fields={fields}
        useRows={useDeliveriesListQuery}
        columns={COLUMNS}
        searchPlaceholder='Note, customer, order or vehicle…'
        emptyMessage='No deliveries yet.'
      />
    </PageContainer>
  );
}
