import { useMemo } from 'react';
import { formatShortDay } from '@/lib/format-values';
import { useStuck } from '@/hooks/use-stuck';
import { cn } from '@/lib/utils';
import { createTimelineScale } from '../utils/timeline-scale';
import { TimelineGrid } from './timeline-bars';
import { TIMELINE_COLUMNS, TimelineRow } from './timeline-row';

const KEY = [
  { label: 'Done', className: 'fill-success' },
  { label: 'In progress', className: 'fill-primary' },
  { label: 'Expected', className: 'fill-muted stroke-muted-foreground/60', isDashed: true },
  { label: 'Today', className: 'fill-foreground', isLine: true },
  { label: 'Due date', className: 'fill-info', isLine: true },
  { label: 'Due date missed', className: 'fill-destructive', isLine: true }
];

function TimelineKey() {
  return (
    <ul className='flex flex-wrap gap-x-5 gap-y-1 text-sm'>
      {KEY.map(({ label, className, isDashed, isLine }) => (
        <li key={label} className='flex items-center gap-2'>
          <svg width='18' height='14' aria-hidden className='shrink-0'>
            <rect
              x={isLine ? 8 : 1}
              y={isLine ? 0 : 3}
              width={isLine ? 2.5 : 16}
              height={isLine ? 14 : 8}
              rx={isLine ? 0 : 2}
              className={className}
              strokeDasharray={isDashed ? '3 2' : undefined}
            />
          </svg>
          {label}
        </li>
      ))}
    </ul>
  );
}

function CalendarHeading({ scale, today }) {
  return (
    <svg width='100%' height='22' aria-hidden className='block'>
      {scale.weeks.map((week) => (
        <text
          key={week.day}
          x={`${week.x}%`}
          dx='4'
          y='15'
          className='fill-muted-foreground text-xs font-medium'
        >
          {formatShortDay(week.day)}
        </text>
      ))}
      <TimelineGrid scale={scale} today={today} />
    </svg>
  );
}

/** Under the page header and the list's search row. */
const HEADING_TOP = 112;

/** Every order on one calendar: what is finished, what is running and what comes next. */
export function OrderTimeline({ rows, today }) {
  const { markRef, isStuck } = useStuck('top', HEADING_TOP);
  const scale = useMemo(() => createTimelineScale(rows, today), [rows, today]);

  return (
    <div>
      <div className='border-b px-5 py-3'>
        <TimelineKey />
      </div>
      <span ref={markRef} aria-hidden className='-mb-px block h-px' />
      <div
        data-list-head
        data-stuck={isStuck}
        className={cn(
          TIMELINE_COLUMNS,
          'edge-below bg-card text-muted-foreground data-[stuck=true]:text-foreground sticky top-[calc(7rem-1px)] z-10 items-center border-b px-4 py-2 text-xs font-semibold transition-colors data-[stuck=true]:after:opacity-100'
        )}
      >
        <span className='hidden pl-7 lg:block'>Order</span>
        <CalendarHeading scale={scale} today={today} />
        <span className='hidden lg:block'>Delivery</span>
      </div>
      <ul className='divide-border divide-y'>
        {rows.map((row) => (
          <TimelineRow key={row.order.id} row={row} scale={scale} today={today} />
        ))}
      </ul>
      <p className='text-muted-foreground max-w-prose border-t px-5 py-4 text-sm'>
        Expected dates are worked out from each station&apos;s daily capacity, the jobs already in
        the queue and when missing materials can arrive. They update after every change.
      </p>
    </div>
  );
}
