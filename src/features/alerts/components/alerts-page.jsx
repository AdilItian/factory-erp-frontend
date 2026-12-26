'use client';

import { parseAsString, useQueryState } from 'nuqs';
import PageContainer from '@/components/layout/page-container';
import { Panel } from '@/components/erp/panel';
import { QueryState } from '@/components/erp/query-state';
import { cn } from '@/lib/utils';
import { useAlertsQuery } from '../api/queries';
import { AlertKinds } from './alert-kinds';
import { AlertList, useVisibleAlerts } from './alert-list';

const GROUPS = [
  {
    severity: 'HIGH',
    title: 'Act today',
    description: 'These stop work or keep a customer waiting.'
  },
  {
    severity: 'MEDIUM',
    title: 'Keep an eye on',
    description: 'Not urgent yet. Plan them this week.'
  }
];

export default function AlertsPage() {
  const query = useAlertsQuery();
  const alerts = useVisibleAlerts(query.data);
  const [kind, setKind] = useQueryState('kind', parseAsString);
  const chosen = alerts.some((alert) => alert.kind === kind) ? kind : null;
  const shown = chosen ? alerts.filter((alert) => alert.kind === chosen) : alerts;
  const groups = GROUPS.map((group) => ({
    ...group,
    rows: shown.filter((alert) => alert.severity === group.severity)
  })).filter(({ rows }) => rows.length);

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
        <div className='space-y-4'>
          <AlertKinds alerts={alerts} chosen={chosen} onChoose={(next) => void setKind(next)} />
          <div className={cn('grid items-start gap-4', groups.length > 1 && 'lg:grid-cols-2')}>
            {groups.map(({ severity, title, description, rows }) => (
              <Panel key={severity} title={`${title} (${rows.length})`} description={description}>
                <AlertList alerts={rows} />
              </Panel>
            ))}
          </div>
        </div>
      </QueryState>
    </PageContainer>
  );
}
