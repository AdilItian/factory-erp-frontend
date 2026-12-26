import { cn } from '@/lib/utils';

/** Label and value rows about one record. Two columns when there is room. */
export function FactList({ facts, className }) {
  return (
    <div className={cn('@container', className)}>
      <dl className='grid gap-x-10 @xl:grid-cols-2'>
        {facts.filter(Boolean).map(({ label, value, hint, tone }) => (
          <div key={label} className='flex justify-between gap-4 py-2'>
            <dt className='text-muted-foreground shrink-0 text-sm'>{label}</dt>
            <dd className='min-w-0 text-right text-sm'>
              <span
                className={cn(
                  'font-semibold break-words',
                  tone === 'bad' && 'text-destructive',
                  tone === 'good' && 'text-success'
                )}
              >
                {value}
              </span>
              {hint ? <span className='text-muted-foreground block text-xs'>{hint}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
