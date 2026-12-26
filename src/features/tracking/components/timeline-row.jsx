import { useState } from 'react';
import { RecordLink } from '@/components/erp/record-link';
import { StatusBadge } from '@/components/erp/status-badge';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { formatNumber, formatShortDay, plural } from '@/lib/format-values';
import { cn } from '@/lib/utils';
import { spareText, stepDates, stepProgress, whereIsIt } from '../utils/step-text';
import { OrderMaterials } from './order-materials';
import { TimelineBars } from './timeline-bars';

/** Order, calendar, delivery. The heading, the rows and the opened steps all share it. */
export const TIMELINE_COLUMNS = 'grid gap-x-4 gap-y-2 lg:grid-cols-[17rem_minmax(0,1fr)_10rem]';

function OrderCell({ row, isOpen, onToggle }) {
  const { order } = row;
  const { now, next } = whereIsIt(row.steps);

  return (
    <div className='flex items-start gap-1'>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className='-ml-2 size-8 shrink-0'
        aria-expanded={isOpen}
        aria-label={`${isOpen ? 'Hide' : 'Show'} stages and materials for ${order.code}`}
        onClick={onToggle}
      >
        <Icons.chevronRight className={cn('size-4 transition-transform', isOpen && 'rotate-90')} />
      </Button>
      <div className='min-w-0 pt-0.5'>
        <p className='text-sm font-semibold'>
          <RecordLink entity='salesOrders' id={order.id}>
            {order.code}
          </RecordLink>
        </p>
        <p className='truncate text-sm'>{order.customer?.name}</p>
        <p className='text-muted-foreground line-clamp-2 text-xs'>
          {order.lines
            .map((line) => `${formatNumber(line.quantity)} ${line.item?.name}`)
            .join(', ')}
        </p>
        <p className='mt-1 text-xs'>
          <span className='font-semibold'>{now}</span>
          {next ? <span className='text-muted-foreground'>, then {next.toLowerCase()}</span> : null}
        </p>
      </div>
    </div>
  );
}

function DeliveryCell({ row }) {
  const isDone = row.outlook === 'DELIVERED';
  const spare = spareText(row);

  return (
    <div className='flex flex-wrap items-center gap-x-3 gap-y-1 pl-7 text-sm lg:block lg:space-y-1 lg:pl-0'>
      <p className='font-semibold'>
        {row.expectedOn
          ? `${isDone ? 'Delivered' : 'Expected'} ${formatShortDay(row.expectedOn)}`
          : 'No delivery date'}
      </p>
      <p className='text-muted-foreground text-xs'>
        {row.dueDate ? `Due ${formatShortDay(row.dueDate)}` : 'No due date'}
        {spare ? `, ${spare}` : ''}
      </p>
      <StatusBadge status={row.outlook} />
    </div>
  );
}

function StepLine({ step, ...chart }) {
  return (
    <li className={cn(TIMELINE_COLUMNS, 'items-center py-1.5')}>
      <div className='flex items-baseline justify-between gap-3 pl-7'>
        <span className='text-sm font-medium'>{step.label}</span>
        <span className='text-muted-foreground text-xs'>{stepProgress(step)}</span>
      </div>
      <TimelineBars {...chart} steps={[step]} barHeight={14} />
      <p className='text-muted-foreground pl-7 text-xs lg:pl-0'>{stepDates(step)}</p>
    </li>
  );
}

export function TimelineRow({ row, scale, today }) {
  const [isOpen, setIsOpen] = useState(false);
  const chart = {
    scale,
    today,
    dueDate: row.dueDate,
    isMissed: ['LATE', 'AT_RISK'].includes(row.outlook) || (row.spareDays ?? 0) < 0
  };

  return (
    <li className='px-4 py-3'>
      <div className={cn(TIMELINE_COLUMNS, 'lg:items-center')}>
        <OrderCell row={row} isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} />
        <TimelineBars {...chart} steps={row.steps} />
        <DeliveryCell row={row} />
      </div>
      {row.unplanned ? (
        <p className='text-warning mt-2 pl-7 text-sm'>
          {plural(row.unplanned, 'piece')} still {row.unplanned === 1 ? 'needs' : 'need'} a work
          order. Open the order and choose Plan production.
        </p>
      ) : null}
      {isOpen ? (
        <div className='mt-3 space-y-4 border-t pt-3'>
          <ol aria-label={`Stages of ${row.order.code}`}>
            {row.steps.map((step) => (
              <StepLine key={step.key} step={step} {...chart} />
            ))}
          </ol>
          <OrderMaterials materials={row.materials} />
        </div>
      ) : null}
    </li>
  );
}
