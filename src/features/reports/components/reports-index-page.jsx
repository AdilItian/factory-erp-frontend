'use client';

import Link from 'next/link';
import { Panel } from '@/components/erp/panel';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { REPORTS } from '../constants/report-catalog';

export default function ReportsIndexPage() {
  const { role } = useDemoRole();
  const visible = REPORTS.filter((report) => report.roles.includes(role.id));
  const groups = [...new Set(visible.map((report) => report.group))];

  return (
    <PageContainer
      pageTitle='Reports'
      pageDescription='Pick a report, choose dates, then print it or download it for a spreadsheet.'
    >
      <div className='grid items-start gap-5 lg:grid-cols-2'>
        {groups.map((group) => (
          <Panel key={group} title={group}>
            <ul className='space-y-1 px-2 pb-2'>
              {visible
                .filter((report) => report.group === group)
                .map((report) => (
                  <li key={report.key}>
                    <Link
                      href={`/dashboard/reports/${report.key}`}
                      className='hover:bg-accent flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors'
                    >
                      <span className='flex-1'>
                        <span className='block text-sm font-medium'>{report.title}</span>
                        <span className='text-muted-foreground block text-sm'>
                          {report.description}
                        </span>
                      </span>
                      <Icons.chevronRight className='text-muted-foreground size-4' />
                    </Link>
                  </li>
                ))}
            </ul>
          </Panel>
        ))}
      </div>
    </PageContainer>
  );
}
