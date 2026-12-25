'use client';

import { useQueryStates, parseAsInteger, parseAsString } from 'nuqs';
import { Suspense, useState } from 'react';
import { FactList } from '@/components/erp/fact-list';
import { Panel } from '@/components/erp/panel';
import { QueryState } from '@/components/erp/query-state';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { WorkOrderFromCheck } from './work-order-from-check';
import { useCatalog } from '@/hooks/use-catalog';
import { formatDay, formatMoney, formatNumber, formatUnitPrice } from '@/lib/format-values';
import { useBuildCheckQuery } from '../api/queries';
import { BuildCheckForm } from './build-check-form';
import { MaterialNeedsTable, linesToOrder } from './material-needs';
import { OrderMaterialsButton } from './order-materials-button';

function Verdict({ check }) {
  const Icon = check.canMake ? Icons.circleCheck : Icons.warning;

  return (
    <div className='bg-card flex flex-wrap items-center gap-4 rounded-lg border p-5'>
      <Icon className={check.canMake ? 'text-success size-10' : 'text-warning size-10'} />
      <div className='min-w-60 flex-1'>
        <p className='text-xl font-semibold'>
          {check.canMake
            ? `Yes, you can make ${formatNumber(check.quantity)} now`
            : `Not yet. You can make ${formatNumber(check.maxNow)} now`}
        </p>
        <p className='text-muted-foreground text-sm'>
          {check.canMake
            ? 'Every material is in stock, after keeping what other jobs need.'
            : `The rest could start around ${formatDay(check.earliestStart)}, if missing materials are ordered today.`}
        </p>
      </div>
      <div className='flex flex-wrap gap-2'>
        {linesToOrder(check).length ? (
          <OrderMaterialsButton lines={linesToOrder(check)}>
            Order what is missing
          </OrderMaterialsButton>
        ) : null}
        <WorkOrderFromCheck check={check} />
      </div>
    </div>
  );
}

function BuildCheckResult({ itemId, quantity }) {
  const query = useBuildCheckQuery({ itemId, quantity });

  return (
    <QueryState query={query}>
      {query.data ? (
        <div className='space-y-5'>
          <Verdict check={query.data} />
          <FactList
            className='lg:grid-cols-4'
            facts={[
              { label: 'Materials', value: formatMoney(query.data.materialCost) },
              { label: 'Labour', value: formatMoney(query.data.labourCost) },
              {
                label: 'Total to make',
                value: formatMoney(query.data.materialCost + query.data.labourCost)
              },
              { label: 'Cost per piece', value: formatUnitPrice(query.data.unitCost) }
            ]}
          />
          <Panel title='Materials needed' description='Wastage is included.'>
            <MaterialNeedsTable check={query.data} />
          </Panel>
        </div>
      ) : null}
    </QueryState>
  );
}

function BuildCheck() {
  const { products } = useCatalog();
  const [asked, setAsked] = useQueryStates({
    item: parseAsString.withDefault(''),
    qty: parseAsInteger.withDefault(500)
  });
  const [initial] = useState(asked);

  return (
    <div className='space-y-5'>
      <BuildCheckForm
        products={products}
        initial={initial}
        onCheck={({ itemId, quantity }) => setAsked({ item: itemId, qty: Number(quantity) })}
      />
      {asked.item ? (
        <BuildCheckResult itemId={asked.item} quantity={asked.qty} />
      ) : (
        <p className='text-muted-foreground text-sm'>
          Choose a product and how many you want to make.
        </p>
      )}
    </div>
  );
}

export default function BuildCheckPage() {
  return (
    <PageContainer
      pageTitle='Can we make it?'
      pageDescription='Pick a product and a quantity to see what it needs, what it costs, and what is missing.'
    >
      <Suspense>
        <BuildCheck />
      </Suspense>
    </PageContainer>
  );
}
