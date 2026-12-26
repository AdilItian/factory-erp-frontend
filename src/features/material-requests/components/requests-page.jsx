'use client';

import { useMemo } from 'react';
import { DueLabel } from '@/components/erp/due-label';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { RecordLink } from '@/components/erp/record-link';
import { RecordList } from '@/components/erp/record-list';
import { StatusBadge } from '@/components/erp/status-badge';
import PageContainer from '@/components/layout/page-container';
import { useCan } from '@/features/demo-mode/utils/use-can';
import { DEMO_PEOPLE } from '@/features/demo-mode/utils/demo-people';
import { useCatalog } from '@/hooks/use-catalog';
import { getEntityName, mapToOptions } from '@/lib/entity';
import { choiceField, dueDateField, yesField } from '@/lib/filter-fields';
import { formatDay } from '@/lib/format-values';
import { useMaterialRequestsQuery } from '../api/queries';
import { REQUEST_STATUS_OPTIONS } from '../constants/request-form-config';
import { RequestFormSheet } from './request-form-sheet';

const COLUMNS = [
  {
    key: 'code',
    header: 'Request',
    render: (row) => (
      <RecordLink entity='materialRequests' id={row.id}>
        {row.code}
      </RecordLink>
    )
  },
  { key: 'purpose', header: 'What for', className: 'max-w-56 truncate' },
  { key: 'requestedBy', header: 'Asked by' },
  { key: 'store', header: 'Store', render: (row) => row.store?.name },
  { key: 'itemNames', header: 'Materials', className: 'max-w-64 truncate' },
  {
    key: 'neededBy',
    header: 'Needed by',
    render: (row) =>
      row.isOpen ? <DueLabel day={row.neededBy} isLate={row.isLate} /> : formatDay(row.neededBy)
  },
  {
    key: 'progress',
    header: 'Issued',
    render: (row) => <ProgressMeter value={row.progress} label={`${row.code} issued`} />
  },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
];

const ASKERS = DEMO_PEOPLE.filter((person) => ['owner', 'manager'].includes(person.roleId)).map(
  ({ name }) => ({ value: name, label: name })
);

export default function RequestsPage() {
  const can = useCan();
  const { stores } = useCatalog();
  const fields = useMemo(
    () => [
      choiceField('status', 'Status', REQUEST_STATUS_OPTIONS),
      choiceField('storeId', 'Store', mapToOptions(stores, getEntityName)),
      choiceField('requestedBy', 'Asked by', ASKERS),
      dueDateField('neededBy', 'Needed by'),
      yesField('isLate', 'Only late requests')
    ],
    [stores]
  );

  return (
    <PageContainer
      pageTitle='Material requests'
      pageDescription='Managers ask a store for materials here. The store issues them, or asks purchasing to buy what is missing.'
      pageHeaderAction={
        can('materials.request') ? (
          <FormSheetTrigger label='Ask a store'>
            {(sheet) => <RequestFormSheet {...sheet} />}
          </FormSheetTrigger>
        ) : null
      }
    >
      <RecordList
        useRows={useMaterialRequestsQuery}
        entity='materialRequests'
        columns={COLUMNS}
        fields={fields}
        searchPlaceholder='Request, person or material…'
        emptyMessage='No material requests found.'
      />
    </PageContainer>
  );
}
