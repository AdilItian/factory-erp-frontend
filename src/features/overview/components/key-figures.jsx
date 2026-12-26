import Link from 'next/link';
import { Dial } from '@/components/charts/dial';
import { MiniColumns } from '@/components/charts/mini-columns';
import { cn } from '@/lib/utils';

const HINT_TONES = { good: 'text-success', bad: 'text-destructive' };
const CHANGE_TONES = {
  good: 'bg-success/10 text-success',
  bad: 'bg-destructive/10 text-destructive'
};

function FigureVisual({ visual }) {
  if (visual.type === 'columns') return <MiniColumns values={visual.values} />;
  if (visual.type === 'gauge')
    return <Dial half percent={visual.percent} className='text-success' />;
  return <Dial percent={visual.percent} className='text-destructive' />;
}

function Figure({ figure }) {
  return (
    <Link
      href={figure.href}
      className='bg-card hover:bg-muted/60 focus-visible:ring-ring flex h-full flex-col p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset md:p-5'
    >
      <span className='flex flex-wrap items-center justify-between gap-x-2 gap-y-1'>
        <span className='text-sm font-semibold'>{figure.label}</span>
        {figure.change ? (
          <span
            className={cn(
              'rounded-md px-2 py-0.5 text-xs font-semibold',
              CHANGE_TONES[figure.tone]
            )}
          >
            {figure.change}
          </span>
        ) : null}
      </span>
      <span className='flex flex-1 items-start justify-between gap-3 pt-3'>
        <span className='min-w-0'>
          <span className='block text-2xl font-bold tracking-tight tabular-nums md:text-3xl'>
            {figure.value}
          </span>
          <span
            className={cn(
              'mt-1 block text-sm',
              (!figure.change && HINT_TONES[figure.tone]) || 'text-muted-foreground'
            )}
          >
            {figure.hint}
          </span>
        </span>
        {figure.visual ? (
          <span className='hidden self-end sm:block'>
            <FigureVisual visual={figure.visual} />
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/** The day's headline numbers in one strip. Each one opens the records behind it. */
export function KeyFigures({ figures }) {
  return (
    <ul className='bg-border grid grid-cols-2 gap-px overflow-hidden rounded-xl border shadow-sm lg:grid-cols-3 [&:has(>:last-child:nth-child(2))]:lg:grid-cols-2 [&:has(>:last-child:nth-child(4))]:lg:grid-cols-2'>
      {figures.map((figure) => (
        <li key={figure.key}>
          <Figure figure={figure} />
        </li>
      ))}
    </ul>
  );
}
