'use client';

import { BarList } from '@/components/charts/bar-list';
import { ColumnChart } from '@/components/charts/column-chart';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { LinkButton } from '@/components/ui/link-button';
import { AlertList, useVisibleAlerts } from '@/features/alerts/components/alert-list';
import { CHART_COLORS } from '@/lib/chart-colors';
import {
  formatMoney,
  formatMoneyShort,
  formatMonth,
  formatNumber,
  formatPercent,
  formatShortDay,
  plural
} from '@/lib/format-values';

const ALERTS_SHOWN = 5;
const MONEY_SERIES = [
  { key: 'revenue', label: 'Sales', color: CHART_COLORS.revenue },
  { key: 'profit', label: 'Profit', color: CHART_COLORS.profit }
];
const OUTPUT_SERIES = [
  { key: 'finished', label: 'Finished', color: CHART_COLORS.finished },
  { key: 'rejected', label: 'Rejected', color: CHART_COLORS.rejected }
];
const STOCK_LABELS = {
  RAW: 'Raw materials',
  PACKAGING: 'Packaging',
  WIP: 'In production',
  FINISHED_GOODS: 'Finished goods',
  OUTLET_FLOOR: 'At outlets'
};

function SeeAll({ href, children = 'See all' }) {
  return (
    <LinkButton
      href={href}
      variant='ghost'
      size='sm'
      className='text-primary hover:text-primary -mr-3'
    >
      {children}
    </LinkButton>
  );
}

export function SalesTrendPanel({ overview, className }) {
  return (
    <Panel
      title='Sales and profit'
      description='The last six months.'
      action={<SeeAll href='/dashboard/reports/profit-by-month'>Open report</SeeAll>}
      className={className}
      padded
    >
      <ColumnChart
        data={overview.trend}
        xKey='month'
        series={MONEY_SERIES}
        formatX={formatMonth}
        formatValue={formatMoney}
        formatAxis={formatMoneyShort}
        label='Sales and profit by month'
        className='xl:h-80'
      />
    </Panel>
  );
}

export function AlertsPanel({ overview, className }) {
  const alerts = useVisibleAlerts(overview.alerts);
  return (
    <Panel
      title='Needs attention'
      action={alerts.length > ALERTS_SHOWN ? <SeeAll href='/dashboard/alerts' /> : null}
      className={className}
    >
      {alerts.length ? (
        <AlertList alerts={alerts.slice(0, ALERTS_SHOWN)} />
      ) : (
        <p className='text-muted-foreground p-4 text-sm'>Nothing needs you right now.</p>
      )}
    </Panel>
  );
}

export function StockValuePanel({ overview, className }) {
  const { value: total, byType } = overview.stock;
  const rows = byType
    .filter(({ value }) => value > 0)
    .toSorted((a, b) => b.value - a.value)
    .map(({ type, value }) => ({
      key: type,
      label: STOCK_LABELS[type] ?? type,
      value,
      hint: `${Math.round((value / total) * 100)}%`
    }));
  return (
    <Panel
      title='Money in stock'
      action={<SeeAll href='/dashboard/reports/stock-valuation'>Open report</SeeAll>}
      className={className}
      padded
    >
      <p className='mb-4 text-2xl font-bold tracking-tight tabular-nums'>
        {formatMoneyShort(total)}
      </p>
      <BarList rows={rows} formatValue={formatMoneyShort} emptyMessage='Nothing in stock.' />
    </Panel>
  );
}

export function DailyOutputPanel({ overview, className }) {
  return (
    <Panel
      title='Pieces finished each day'
      description='The last 14 days.'
      action={<SeeAll href='/dashboard/reports/production-output'>Open report</SeeAll>}
      className={className}
      padded
    >
      <ColumnChart
        data={overview.production.daily}
        xKey='day'
        series={OUTPUT_SERIES}
        formatX={formatShortDay}
        formatValue={formatNumber}
        label='Pieces finished and rejected by day'
      />
    </Panel>
  );
}

export function StationLoadPanel({ overview, className }) {
  return (
    <Panel
      title='Work waiting at stations'
      action={<SeeAll href='/dashboard/production/board'>Factory board</SeeAll>}
      className={className}
      padded
    >
      <BarList
        rows={overview.production.stations.map((station) => ({
          key: station.workCenterId,
          label: station.name,
          value: station.waiting,
          hint: station.waiting ? plural(station.jobs, 'job') : null
        }))}
        formatValue={(value) => (value ? plural(value, 'piece') : 'Free')}
      />
    </Panel>
  );
}

export function TopProductsPanel({ overview, className }) {
  return (
    <Panel
      title='Best sellers'
      description='Sales value, with profit margin beside it.'
      action={<SeeAll href='/dashboard/reports/sales-by-product'>Open report</SeeAll>}
      className={className}
      padded
    >
      <BarList
        rows={overview.topProducts.map((row) => ({
          key: row.itemId,
          label: (
            <RecordLink entity='items' id={row.itemId}>
              {row.item?.name}
            </RecordLink>
          ),
          value: row.revenue,
          hint: `${formatPercent(row.margin)} margin`
        }))}
        formatValue={formatMoneyShort}
      />
    </Panel>
  );
}
