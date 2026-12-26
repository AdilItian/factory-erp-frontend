import { OrderBlockers } from '@/components/erp/order-blockers';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { QueryState } from '@/components/erp/query-state';
import { RecordLink } from '@/components/erp/record-link';
import { StageTrack } from '@/components/erp/stage-track';
import { useOrderTrackingQuery } from '@/features/sales/api/queries';
import { formatDay, formatDaysLeft, formatMoney } from '@/lib/format-values';
import { cn } from '@/lib/utils';

function TrackedOrder({ order }) {
  const query = useOrderTrackingQuery(order.id);

  return (
    <article>
      <header className='flex flex-wrap items-center gap-x-6 gap-y-2 px-5 pt-4'>
        <div className='min-w-48 flex-1'>
          <h2 className='text-base font-semibold'>
            <RecordLink entity='salesOrders' id={order.id}>
              {order.code}
            </RecordLink>{' '}
            for {order.customer?.name}
          </h2>
          <p className='text-muted-foreground text-sm'>
            {order.lines.map((line) => line.item?.name).join(', ')}
          </p>
        </div>
        <p className='text-sm'>
          Due {formatDay(order.dueDate)}
          {order.status === 'DELIVERED' ? null : (
            <span
              className={cn(
                'block font-medium',
                order.isLate ? 'text-destructive' : 'text-muted-foreground'
              )}
            >
              {formatDaysLeft(order.daysLeft)}
            </span>
          )}
        </p>
        <p className='text-sm font-semibold tabular-nums'>{formatMoney(order.total)}</p>
        <ProgressMeter value={order.progress} label={`${order.code} progress`} className='w-40' />
      </header>
      <QueryState query={query}>
        {query.data ? (
          <>
            <div className='px-5 py-4'>
              <StageTrack steps={query.data.milestones} label={`${order.code} progress`} />
            </div>
            {query.data.blockers.length ? <OrderBlockers blockers={query.data.blockers} /> : null}
          </>
        ) : null}
      </QueryState>
    </article>
  );
}

/** One card per order, with what is holding it up. */
export function OrderSteps({ rows }) {
  return (
    <div className='divide-background divide-y-8'>
      {rows.map(({ order }) => (
        <TrackedOrder key={order.id} order={order} />
      ))}
    </div>
  );
}
