'use client';

import { parseAsString, useQueryStates } from 'nuqs';
import { Suspense } from 'react';
import { EntityList } from '@/components/erp/entity-list';
import { Panel } from '@/components/erp/panel';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import { downloadCsv } from '@/lib/download-csv';
import { formatDay } from '@/lib/format-values';
import { matchingRows } from '@/lib/list-rows';
import { useReportQuery } from '../api/queries';
import { findReport } from '../constants/report-catalog';
import { reportFields } from '../utils/report-fields';
import { ReportChart } from './report-chart';
import { ReportTable } from './report-table';

const RANGE = { dateFrom: parseAsString.withDefault(''), dateTo: parseAsString.withDefault('') };

function rangeText({ from, to }) {
  if (!from && !to) return 'All dates';
  return `${from ? formatDay(from) : 'The start'} to ${to ? formatDay(to) : 'today'}`;
}

function csvColumns(report) {
  return report.columns.flatMap((column) =>
    column.kind === 'quantity' ? [column, { key: 'unit', header: 'Unit' }] : [column]
  );
}

function ReportActions({ report, rows }) {
  return (
    <div className='ml-auto flex gap-2'>
      <Button
        variant='outline'
        className='h-10'
        disabled={!rows.length}
        onClick={() => downloadCsv(`${report.key}.csv`, csvColumns(report), rows)}
      >
        <Icons.fileTypeXls className='size-4' />
        <span className='max-sm:sr-only'>Download CSV</span>
      </Button>
      <Button variant='outline' className='h-10' onClick={() => window.print()}>
        <Icons.print className='size-4' />
        <span className='max-sm:sr-only'>Print</span>
      </Button>
    </div>
  );
}

function Report({ report }) {
  const [{ dateFrom, dateTo }] = useQueryStates(RANGE);
  const range = { from: dateFrom, to: dateTo };
  const data = useReportQuery(report.key, report.hasDates ? range : undefined);
  const all = data.data?.rows;
  const list = useListParams({ fields: reportFields(report, all ?? []) });
  // The dates are applied while the report is worked out, so they are not matched again here.
  const filters = { ...list.filters, dateFrom: undefined, dateTo: undefined };
  const query = useLocalList({ ...data, data: all }, { filters });
  const rows = matchingRows(all ?? [], filters);

  return (
    <>
      <p className='mb-4 hidden text-sm print:block'>
        {report.hasDates ? rangeText(range) : `As of ${formatDay(new Date())}`}
      </p>
      <EntityList
        list={list}
        query={query}
        searchPlaceholder='Search this report…'
        emptyMessage='Nothing to report.'
        toolbar={<ReportActions report={report} rows={rows} />}
      >
        <div>
          {report.chart ? (
            <Panel padded>
              <ReportChart report={report} rows={rows} />
            </Panel>
          ) : null}
          <Panel className='print:hidden'>
            <ReportTable columns={report.columns} rows={query.data?.items} totalOf={rows} />
          </Panel>
          <Panel className='hidden print:block'>
            <ReportTable columns={report.columns} rows={rows} totalOf={rows} />
          </Panel>
        </div>
      </EntityList>
    </>
  );
}

export default function ReportPage({ reportKey }) {
  const { role } = useDemoRole();
  const report = findReport(reportKey);
  const canOpen = report?.roles.includes(role.id);

  return (
    <PageContainer
      pageTitle={canOpen ? report.title : 'Report not available'}
      pageDescription={
        canOpen ? report.description : 'It does not exist, or your role cannot open it.'
      }
      pageHeaderAction={
        <LinkButton href='/dashboard/reports' variant='outline'>
          <Icons.chevronLeft className='size-4' />
          All reports
        </LinkButton>
      }
    >
      {canOpen ? (
        <Suspense>
          <Report key={report.key} report={report} />
        </Suspense>
      ) : null}
    </PageContainer>
  );
}
