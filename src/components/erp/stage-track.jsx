import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

function Marker({ state }) {
  return (
    <span
      className={cn(
        'z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2',
        state === 'DONE' && 'border-success bg-success text-card',
        state === 'ACTIVE' && 'border-primary bg-card text-primary',
        state === 'WAITING' && 'border-input bg-card text-muted-foreground'
      )}
    >
      {state === 'DONE' ? <Icons.check className='size-4' /> : null}
      {state === 'ACTIVE' ? <span className='bg-primary size-2 rounded-full' /> : null}
    </span>
  );
}

const STATE_TEXT = { DONE: 'Done', WAITING: 'Not started' };

/**
 * The route an order takes through the factory. Finished work is a solid seam and
 * work still to come is a row of stitches. `steps`: `{ key, label, state, percent, hint }`.
 */
export function StageTrack({ steps, label = 'Progress' }) {
  return (
    <ol aria-label={label} className='flex flex-col md:flex-row'>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li
            key={step.key}
            aria-current={step.state === 'ACTIVE' ? 'step' : undefined}
            className='relative flex flex-1 gap-3 pb-6 last:flex-none last:pb-0 md:flex-col md:gap-2 md:pr-4 md:pb-0'
          >
            {isLast ? null : (
              <span
                aria-hidden
                className={cn(
                  'absolute top-7 bottom-0 left-3.25 border-l-2 md:top-3.25 md:right-0 md:bottom-auto md:left-7 md:border-t-2 md:border-l-0',
                  step.state === 'DONE' ? 'border-success' : 'border-input border-dashed'
                )}
              />
            )}
            <Marker state={step.state} />
            <div>
              <p
                className={cn(
                  'text-sm font-semibold',
                  step.state === 'WAITING' && 'text-muted-foreground font-medium'
                )}
              >
                {step.label}
              </p>
              <p className='text-muted-foreground text-sm'>
                {step.hint ?? STATE_TEXT[step.state] ?? `${step.percent}% done`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
