'use client';

import { Panel } from '@/components/erp/panel';
import { Icons } from '@/components/icons';
import { DragScroll } from '@/components/ui/drag-scroll';
import { LinkButton } from '@/components/ui/link-button';
import { useOpenRecord } from '@/hooks/use-open-record';
import { formatShortDay, plural } from '@/lib/format-values';
import { cn } from '@/lib/utils';

const ORDERS_SHOWN = 3;
const STEP_ICONS = {
  Confirmed: Icons.salesOrder,
  'Materials ready': Icons.boxes,
  'In production': Icons.production,
  'Quality check': Icons.check,
  Packed: Icons.package,
  Delivered: Icons.gatePass
};

function OrderTag({ order, onOpen }) {
  return (
    <li>
      <button
        type='button'
        onClick={onOpen}
        className='bg-muted/60 hover:bg-muted focus-visible:ring-ring w-full cursor-pointer rounded-md px-3 py-2.5 text-left text-sm focus-visible:ring-2 focus-visible:outline-none'
      >
        <span className='block font-semibold'>{order.code}</span>
        <span className='block truncate'>{order.customer}</span>
        <span
          className={cn(
            'block',
            order.isLate ? 'text-destructive font-medium' : 'text-muted-foreground'
          )}
        >
          {order.isLate ? 'Late, was due' : 'Due'} {formatShortDay(order.dueDate)}
        </span>
      </button>
    </li>
  );
}

function Station({ step, isLast, onOpen }) {
  const Icon = STEP_ICONS[step.label] ?? Icons.production;
  const count = step.orders.length;
  const hidden = count - ORDERS_SHOWN;

  return (
    <li className='relative min-w-40 flex-1 pr-4 last:pr-0'>
      {isLast ? null : (
        <span aria-hidden className='border-input/50 absolute top-5 right-0 left-10 border-t-2' />
      )}
      <span
        className={cn(
          'relative z-10 flex size-10 items-center justify-center rounded-full',
          count
            ? 'bg-primary text-primary-foreground'
            : 'bg-card border-input/60 text-muted-foreground border-2'
        )}
      >
        <Icon className='size-5' />
      </span>
      <p className='mt-3 text-sm font-semibold'>{step.label}</p>
      <p className='text-muted-foreground mb-3 text-sm'>
        {count ? plural(count, 'order') : 'None here'}
      </p>
      <ul className='space-y-2'>
        {step.orders.slice(0, ORDERS_SHOWN).map((order) => (
          <OrderTag key={order.id} order={order} onOpen={() => onOpen(order.id)} />
        ))}
      </ul>
      {hidden > 0 ? <p className='text-muted-foreground mt-2 text-sm'>and {hidden} more</p> : null}
    </li>
  );
}

/** Every open order, standing at the step of the factory it is on now. */
export function FactoryLinePanel({ overview, className }) {
  const { open } = useOpenRecord();
  const steps = overview.orderStages;

  return (
    <Panel
      title='Orders on the factory line'
      description='Each open order stands at the step it is on now. Click one to see it.'
      action={
        <LinkButton
          href='/dashboard/tracking'
          variant='ghost'
          size='sm'
          className='text-primary hover:text-primary -mr-3'
        >
          Open timeline
        </LinkButton>
      }
      className={className}
    >
      <DragScroll>
        <ol className='flex px-5 pt-2 pb-5'>
          {steps.map((step, index) => (
            <Station
              key={step.label}
              step={step}
              isLast={index === steps.length - 1}
              onOpen={(id) => open('salesOrders', id)}
            />
          ))}
        </ol>
      </DragScroll>
    </Panel>
  );
}
