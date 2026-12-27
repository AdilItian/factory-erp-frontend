'use client';

import { useMemo } from 'react';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { RecordList } from '@/components/erp/record-list';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { LinkButton } from '@/components/ui/link-button';
import { activeField, choiceField } from '@/lib/filter-fields';
import { useSetupOptionsQuery, useSetupRowsQuery } from '../api/queries';
import { findSetupList } from '../constants/setup-lists';
import { toChoices } from '../utils/setup-form';
import { linkedTables } from '../utils/setup-tables';
import { setupColumns } from './setup-columns';
import { SetupRowFormSheet } from './setup-row-form-sheet';

const NONE = {};

function filterFields(list, options) {
  const linked = list.fields
    .filter(({ type }) => type === 'link' || type === 'choice')
    .map((field) =>
      choiceField(
        field.name,
        field.label,
        field.type === 'link' ? toChoices(options[field.to]) : field.options
      )
    );
  return [...linked, activeField];
}

export default function SetupListPage({ listKey }) {
  const list = findSetupList(listKey);
  const { data: options = NONE } = useSetupOptionsQuery(linkedTables(list));
  const fields = useMemo(() => filterFields(list, options), [list, options]);
  const columns = useMemo(() => setupColumns(list), [list]);
  const useRows = (filters) => useSetupRowsQuery(list.key, filters);

  return (
    <PageContainer
      pageTitle={list.title}
      pageDescription={list.description}
      pageHeaderAction={
        <>
          <LinkButton href='/dashboard/setup' variant='outline'>
            <Icons.chevronLeft className='size-4' />
            All setup
          </LinkButton>
          <FormSheetTrigger label={`Add ${list.one}`}>
            {(sheet) => <SetupRowFormSheet list={list} {...sheet} />}
          </FormSheetTrigger>
        </>
      }
    >
      <RecordList
        useRows={useRows}
        columns={columns}
        fields={fields}
        searchPlaceholder={`Search ${list.title.toLowerCase()}…`}
        emptyMessage={`Nothing here yet. Add your first ${list.one}.`}
      />
    </PageContainer>
  );
}
