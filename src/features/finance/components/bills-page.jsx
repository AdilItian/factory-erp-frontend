'use client';

import { Suspense } from 'react';
import { EntityList } from '@/components/erp/entity-list';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import PageContainer from '@/components/layout/page-container';
import { PaySupplierSheet } from '@/features/purchasing/components/pay-supplier-sheet';
import { useReportQuery } from '@/features/reports/api/queries';
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import { sumBy } from '@/lib/collections';
import { choiceField, choicesFrom, dateField, moneyField } from '@/lib/filter-fields';
import { matchingRows } from '@/lib/list-rows';
import { formatDay, formatMoney } from '@/lib/format-values';

const COLUMNS = [
  {
    key: 'code',
    header: 'Purchase order',
    render: (row) => (
      <RecordLink entity='purchaseOrders' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'supplier', header: 'Supplier' },
  { key: 'date', header: 'Ordered', render: (row) => formatDay(row.date) },
  {
    key: 'received',
    header: 'Goods received',
    align: 'right',
    render: (row) => formatMoney(row.received)
  },
  { key: 'paid', header: 'Paid', align: 'right', render: (row) => formatMoney(row.paid) },
  { key: 'due', header: 'Still to pay', align: 'right', render: (row) => formatMoney(row.due) },
  {
    key: 'pay',
    header: '',
    align: 'right',
    render: (row) => (
      <FormSheetTrigger label='Pay' icon='billing' variant='outline'>
        {(sheet) => <PaySupplierSheet order={row} {...sheet} />}
      </FormSheetTrigger>
    )
  }
];

function Bills() {
  const report = useReportQuery('payables');
  const all = report.data?.rows;
  const list = useListParams({
    fields: [
      choiceField('supplier', 'Supplier', choicesFrom(all ?? [], 'supplier')),
      dateField('date', 'Ordered'),
      moneyField('due', 'Still to pay')
    ]
  });
  const query = useLocalList({ ...report, data: all }, list);
  const matching = matchingRows(all ?? [], list.filters);

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Purchase order or supplier…'
      emptyMessage='Every supplier is paid.'
    >
      <Panel title={`${formatMoney(sumBy(matching, 'due'))} to pay`} description='Largest first.'>
        <RecordTable entity='purchaseOrders' columns={COLUMNS} rows={query.data?.items} />
      </Panel>
    </EntityList>
  );
}

export default function BillsPage() {
  return (
    <PageContainer
      pageTitle='Supplier bills'
      pageDescription='Goods you have received and not finished paying for.'
    >
      <Suspense>
        <Bills />
      </Suspense>
    </PageContainer>
  );
}
