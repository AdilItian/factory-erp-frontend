'use client';

import { useStuck } from '@/hooks/use-stuck';
import { cn } from '@/lib/utils';

/**
 * The top of a list card. It stays under the page header while the rows slide beneath it.
 * The strip behind it has the page colour, so nothing shows around the rounded corners.
 */
export function ListTop({ alone = false, children }) {
  const { markRef, isStuck } = useStuck('top');

  return (
    <>
      <span ref={markRef} aria-hidden className='-mb-px block h-px' />
      <div data-stuck={isStuck} className='bg-background group/bar sticky top-14 z-20 print:hidden'>
        <div
          className={cn(
            'bg-card edge-below flex h-14 items-center gap-2 border px-2 transition-shadow duration-200',
            alone
              ? 'rounded-xl shadow-sm'
              : 'rounded-t-xl in-[[data-list-frame]:not(:has(thead,[data-list-head]))]:group-data-[stuck=true]/bar:after:opacity-100'
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}

/** The bottom of a list card. It stays in reach at the foot of the screen, then rests under the rows. */
export function ListBottom({ children }) {
  const { markRef, isStuck } = useStuck('bottom');

  return (
    <>
      <div
        data-stuck={isStuck}
        className='bg-background group/bar sticky bottom-0 z-20 pb-3 print:hidden'
      >
        <div className='bg-card edge-above flex min-h-14 items-center justify-between gap-3 rounded-b-xl border px-3 py-2 group-data-[stuck=true]/bar:before:opacity-100 sm:pl-5'>
          {children}
        </div>
      </div>
      <span ref={markRef} aria-hidden className='-mt-px block h-px' />
    </>
  );
}

/** What sits between the top and the bottom: the rows, or a message in their place. */
export function ListBody({ isLast = false, children }) {
  return (
    <div
      className={cn(
        'bg-card min-w-0 border-x print:border-0',
        isLast && 'overflow-hidden rounded-b-xl border-b'
      )}
    >
      {children}
    </div>
  );
}
