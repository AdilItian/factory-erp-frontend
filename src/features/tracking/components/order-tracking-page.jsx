'use client';

import { useQueryState } from 'nuqs';
import { Suspense } from 'react';
import { EntityList } from '@/components/erp/entity-list';
import PageContainer from '@/components/layout/page-container';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCustomerField } from '@/hooks/use-filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import { choiceField, dueDateField, yesField } from '@/lib/filter-fields';
import { useOrderScheduleQuery } from '../api/queries';
import { OUTLOOK_OPTIONS, orderRows } from '../utils/order-rows';
import { MaterialUse } from './material-use';
import { OrderSteps } from './order-steps';
import { OrderTimeline } from './order-timeline';

const VIEWS = {
  timeline: { label: 'Timeline', View: OrderTimeline },
  steps: { label: 'Step by step', View: OrderSteps },
  materials: { label: 'Materials', View: MaterialUse }
};

function TrackedOrders() {
  const [view, setView] = useQueryState('view', { defaultValue: 'timeline' });
  const list = useListParams({
    perPage: 50,
    fields: [
      choiceField('outlook', 'How it is going', OUTLOOK_OPTIONS),
      yesField('needsMaterials', 'Only orders waiting for materials'),
      dueDateField('dueDate', 'Due date'),
      useCustomerField()
    ]
  });
  const schedule = useOrderScheduleQuery();
  const query = useLocalList(
    {
      ...schedule,
      data:
        schedule.data &&
        orderRows(schedule.data.orders, { withDelivered: Boolean(list.values.outlook) })
    },
    list
  );
  const current = VIEWS[view] ? view : 'timeline';
  const { View } = VIEWS[current];

  return (
    <div className='space-y-3'>
      <Tabs value={current} onValueChange={setView}>
        <TabsList aria-label='View'>
          {Object.entries(VIEWS).map(([key, { label }]) => (
            <TabsTrigger key={key} value={key} className='px-3'>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <EntityList
        list={list}
        query={query}
        searchPlaceholder='Order, customer or product…'
        emptyMessage='No open orders.'
      >
        {query.data ? <View rows={query.data.items} today={schedule.data.today} /> : null}
      </EntityList>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <PageContainer
      pageTitle='Order tracking'
      pageDescription='Where every order is, what comes next, when it should be delivered, and which materials it needs.'
    >
      <Suspense>
        <TrackedOrders />
      </Suspense>
    </PageContainer>
  );
}
