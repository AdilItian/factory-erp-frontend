'use client';

import { QueryState } from '@/components/erp/query-state';
import PageContainer from '@/components/layout/page-container';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { ToDoPanel } from '@/features/notifications/components/to-do-panel';
import { formatDay } from '@/lib/format-values';
import { useOverviewQuery } from '../api/queries';
import { keyFigures } from '../constants/key-figures';
import { FactoryLinePanel } from './factory-line-panel';
import { KeyFigures } from './key-figures';
import {
  AlertsPanel,
  DailyOutputPanel,
  SalesTrendPanel,
  StationLoadPanel,
  StockValuePanel,
  TopProductsPanel
} from './overview-panels';
import { RecentActivityPanel } from './recent-activity-panel';

const WIDE = 'xl:col-span-2';
const FULL = 'xl:col-span-3';

/** What each role sees first, as `[panel, className]` in reading order. */
const LAYOUTS = {
  owner: [
    [FactoryLinePanel, FULL],
    [SalesTrendPanel, WIDE],
    [AlertsPanel],
    [DailyOutputPanel, WIDE],
    [RecentActivityPanel],
    [StockValuePanel],
    [TopProductsPanel],
    [StationLoadPanel]
  ],
  manager: [
    [ToDoPanel, WIDE],
    [AlertsPanel],
    [FactoryLinePanel, FULL],
    [DailyOutputPanel, WIDE],
    [StationLoadPanel],
    [StockValuePanel],
    [RecentActivityPanel]
  ],
  store: [[ToDoPanel, WIDE], [AlertsPanel], [StockValuePanel]],
  sales: [[ToDoPanel, WIDE], [AlertsPanel], [FactoryLinePanel, FULL]],
  buyer: [[ToDoPanel, WIDE], [AlertsPanel], [StockValuePanel]],
  accounts: [[ToDoPanel, WIDE], [AlertsPanel], [SalesTrendPanel, WIDE], [StockValuePanel]]
};

export default function OverviewPage() {
  const query = useOverviewQuery();
  const { role } = useDemoRole();

  return (
    <PageContainer
      pageTitle='Dashboard'
      pageDescription={`How the factory is doing on ${formatDay(new Date())}.`}
    >
      <QueryState query={query}>
        {query.data ? (
          <div className='space-y-5'>
            <KeyFigures figures={keyFigures(role.id, query.data)} />
            <div key={role.id} className='grid gap-5 xl:grid-cols-3'>
              {LAYOUTS[role.id].map(([Section, className], index) => (
                <Section key={index} overview={query.data} className={className} />
              ))}
            </div>
          </div>
        ) : null}
      </QueryState>
    </PageContainer>
  );
}
