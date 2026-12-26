import { Icons } from '@/components/icons';
import { personById } from '@/features/demo-mode/utils/demo-people';
import { cn } from '@/lib/utils';

function StepMark({ step, isCurrent }) {
  if (step.isDone) return <Icons.circleCheck className='text-success size-4.5 shrink-0' />;
  return (
    <span
      aria-hidden
      className={cn(
        'mx-0.5 size-3.5 shrink-0 rounded-full border-2',
        isCurrent ? 'border-primary bg-primary/20' : 'border-input'
      )}
    />
  );
}

/** Every step of the story, so an audience can see what has happened and what is left. */
export function StepList({ steps, currentId }) {
  return (
    <ol className='max-h-[40vh] space-y-0.5 overflow-y-auto px-2 pb-2'>
      {steps.map((step) => (
        <li
          key={step.id}
          aria-current={step.id === currentId ? 'step' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-md px-3 py-1.5 text-sm',
            step.id === currentId && 'bg-accent font-semibold',
            !step.isNeeded && 'text-muted-foreground'
          )}
        >
          <StepMark step={step} isCurrent={step.id === currentId} />
          <span className='min-w-0 flex-1 truncate'>{step.title}</span>
          <span className='text-muted-foreground shrink-0 text-xs font-normal'>
            {step.isNeeded ? personById(step.personId).name.split(' ')[0] : 'Not needed'}
          </span>
        </li>
      ))}
    </ol>
  );
}
