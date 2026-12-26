'use client';

import { choiceField, dateField } from '@/lib/filter-fields';
import { mapUsersToOptions, useUsersOptionsQuery } from '@/features/users/api/management-queries';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { formatTime } from '@/lib/format-values';
import { useActivityQuery } from '../api/queries';

const ENTITY_LABELS = {
  salesOrders: 'Sales orders',
  workOrders: 'Work orders',
  purchaseOrders: 'Purchase orders',
  items: 'Stock counts',
  posSales: 'Outlet sales'
};
const ENTITY_OPTIONS = Object.entries(ENTITY_LABELS).map(([value, label]) => ({ value, label }));

const COLUMNS = [
  { key: 'at', header: 'When', render: (row) => formatTime(row.at) },
  { key: 'actor', header: 'Who' },
  {
    key: 'code',
    header: 'Record',
    render: (row) => (
      <RecordLink entity={row.entity} id={row.entityId}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'message', header: 'What happened' }
];

export default function ActivityPage() {
  const { data: users = [] } = useUsersOptionsQuery();
  const people = mapUsersToOptions(users).map(({ label }) => ({ value: label, label }));
  const fields = [
    choiceField('entity', 'Kind of record', ENTITY_OPTIONS),
    choiceField('actor', 'Person', people),
    dateField('at', 'Date')
  ];
  return (
    <PageContainer
      pageTitle='Activity'
      pageDescription='Who did what, and when. Everything recorded in the system leaves a line here.'
    >
      <RecordList
        fields={fields}
        useRows={useActivityQuery}
        columns={COLUMNS}
        searchPlaceholder='Person, order number or words…'
        emptyMessage='No activity yet.'
      />
    </PageContainer>
  );
}
