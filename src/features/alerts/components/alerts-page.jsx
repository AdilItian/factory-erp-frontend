'use client';

import PageContainer from '@/components/layout/page-container';
import { QueryState } from '@/components/erp/query-state';
import { useAlertsQuery } from '../api/queries';
import { AlertList, useVisibleAlerts } from './alert-list';

const GROUPS = [
  { severity: 'HIGH', title: 'Act today' },
  { severity: 'MEDIUM', title: 'Keep an eye on' }
];

export default function AlertsPage() {
  const query = useAlertsQuery();
  const alerts = useVisibleAlerts(query.data);

  return (
    <PageContainer
      pageTitle='Alerts'
      pageDescription='Late orders, missing materials and overdue payments. Each one clears itself when the problem is solved.'
    >
      <QueryState
        query={query}
        isEmpty={!alerts.length}
        emptyMessage='Nothing needs attention today.'
      >
        <div className='max-w-3xl space-y-6'>
          {GROUPS.map(({ severity, title }) => {
            const rows = alerts.filter((alert) => alert.severity === severity);
            if (!rows.length) return null;
            return (
              <section key={severity}>
                <h3 className='mb-2 text-base font-semibold'>
                  {title} <span className='text-muted-foreground font-normal'>({rows.length})</span>
                </h3>
                <div className='bg-card overflow-hidden rounded-lg border'>
                  <AlertList alerts={rows} />
                </div>
              </section>
            );
          })}
        </div>
      </QueryState>
    </PageContainer>
  );
}
