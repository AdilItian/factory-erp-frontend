'use client';

import { QueryState } from '@/components/erp/query-state';
import { RecordLink } from '@/components/erp/record-link';
import { DragScroll } from '@/components/ui/drag-scroll';
import { Progress } from '@/components/ui/progress';
import PageContainer from '@/components/layout/page-container';
import { useOpenRecord } from '@/hooks/use-open-record';
import { formatNumber, formatShortDay, plural } from '@/lib/format-values';
import { cn } from '@/lib/utils';
import { useProductionBoardQuery } from '../api/queries';

const HAS_ITS_OWN_CLICK = 'a, button';

function JobCard({ job }) {
  const { open } = useOpenRecord();
  const percent = Math.round((job.doneQty / Math.max(1, job.quantity)) * 100);

  return (
    // The card is a larger target for the mouse. Its number is a link, which the keyboard reaches.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <li
      onClick={({ target }) =>
        target.closest(HAS_ITS_OWN_CLICK) ? null : open('workOrders', job.workOrderId)
      }
      className='bg-card hover:border-input cursor-pointer space-y-2 rounded-md border p-3 shadow-sm transition-colors'
    >
      <div className='flex items-baseline justify-between gap-2'>
        <RecordLink entity='workOrders' id={job.workOrderId} className='text-sm whitespace-nowrap'>
          {job.code}
        </RecordLink>
        <span
          className={cn(
            'text-xs whitespace-nowrap',
            job.isLate ? 'text-destructive font-medium' : 'text-muted-foreground'
          )}
        >
          {job.isLate ? 'Late' : 'Due'} {formatShortDay(job.dueDate)}
        </span>
      </div>
      <p className='text-sm'>{job.item?.name}</p>
      <Progress
        value={percent}
        aria-label={`${job.code} at this station`}
        className='text-info h-1.5'
      />
      <p className='text-muted-foreground text-xs tabular-nums'>
        {formatNumber(job.doneQty)} of {formatNumber(job.quantity)} done,{' '}
        <span className='text-foreground font-medium'>{formatNumber(job.waiting)} waiting</span>
      </p>
    </li>
  );
}

function loadText({ waiting, loadDays }) {
  if (!waiting) return 'Free now';
  return loadDays < 1 ? 'Under a day of work' : `About ${plural(loadDays, 'day')} of work`;
}

function Station({ station }) {
  const isOverloaded = station.loadDays > 2;

  return (
    <section className='bg-muted/50 flex min-w-64 flex-1 flex-col rounded-lg border'>
      <header className='border-b px-3 py-3'>
        <h2 className='text-base font-semibold'>{station.name}</h2>
        <p className='text-muted-foreground text-sm'>
          {station.waiting ? `${plural(station.waiting, 'piece')} waiting` : 'Nothing waiting'}
        </p>
        <p
          className={cn(
            'text-xs',
            isOverloaded ? 'text-warning font-medium' : 'text-muted-foreground'
          )}
        >
          {loadText(station)}, {formatNumber(station.todayQty)} done today
        </p>
      </header>
      <ul className='flex-1 space-y-2 p-2'>
        {station.jobs.map((job) => (
          <JobCard key={job.workOrderId} job={job} />
        ))}
      </ul>
    </section>
  );
}

export default function ProductionBoardPage() {
  const query = useProductionBoardQuery();

  return (
    <PageContainer
      pageTitle='Factory board'
      pageDescription='What is at each station right now. Drag the board sideways to see more. Open a job to record what was finished.'
    >
      <QueryState
        query={query}
        isEmpty={!query.data?.length}
        emptyMessage='No stations set up yet.'
      >
        <DragScroll className='flex items-stretch gap-3 pb-3'>
          {(query.data ?? []).map((station) => (
            <Station key={station.workCenterId} station={station} />
          ))}
        </DragScroll>
      </QueryState>
    </PageContainer>
  );
}
