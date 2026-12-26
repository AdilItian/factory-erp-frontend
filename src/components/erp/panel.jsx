import { cn } from '@/lib/utils';

/** A titled block on a page. Tables sit edge to edge, so padding is opt-in. In a list it is part of the list's card. */
export function Panel({ title, description, action, padded = false, className, children }) {
  return (
    <section
      className={cn(
        'bg-card flex min-w-0 flex-col rounded-xl border shadow-sm',
        'in-data-list-frame:rounded-none in-data-list-frame:border-0 in-data-list-frame:shadow-none',
        className
      )}
    >
      {title ? (
        <div className='flex items-center justify-between gap-3 px-5 pt-4 pb-3'>
          <div className='min-w-0'>
            <h2 className='text-base font-semibold'>{title}</h2>
            {description ? (
              <p className='text-muted-foreground mt-0.5 text-sm'>{description}</p>
            ) : null}
          </div>
          {action ? <div className='shrink-0 print:hidden'>{action}</div> : null}
        </div>
      ) : null}
      <div
        className={cn('min-w-0 flex-1', padded && 'px-5 pb-5', padded && (title ? 'pt-1' : 'pt-5'))}
      >
        {children}
      </div>
    </section>
  );
}
