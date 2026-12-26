'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { cn } from '@/lib/utils';
import { ChartTooltipCard } from './chart-tooltip-card';
import { Swatch } from './swatch';

const asIs = (value) => value;

function Legend({ series }) {
  return (
    <ul className='mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm'>
      {series.map(({ key, label, color }) => (
        <li key={key} className='flex items-center gap-2'>
          <Swatch color={color} />
          {label}
        </li>
      ))}
    </ul>
  );
}

/**
 * Columns over time or across names. `series`: `{ key, label, color }`.
 * All series share one axis, so only plot amounts of the same kind together.
 */
export function ColumnChart({
  data,
  xKey,
  series,
  label,
  formatX = asIs,
  formatValue = asIs,
  formatAxis = formatValue,
  className
}) {
  const config = Object.fromEntries(series.map((row) => [row.key, { label: row.label }]));

  return (
    <div>
      {series.length > 1 ? <Legend series={series} /> : null}
      <ChartContainer config={config} className={cn('aspect-auto h-60 w-full', className)}>
        <BarChart data={data} barGap={2} barCategoryGap='28%' accessibilityLayer aria-label={label}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey={xKey}
            tickFormatter={formatX}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={12}
          />
          <YAxis tickFormatter={formatAxis} tickLine={false} axisLine={false} width={84} />
          <ChartTooltip
            content={<ChartTooltipCard formatLabel={formatX} formatValue={formatValue} />}
          />
          {series.map((row) => (
            <Bar
              key={row.key}
              dataKey={row.key}
              name={row.label}
              fill={row.color}
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ChartContainer>
    </div>
  );
}
