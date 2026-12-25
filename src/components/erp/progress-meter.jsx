import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export function ProgressMeter({ value = 0, label, className }) {
  return (
    <div className={cn('flex min-w-24 items-center gap-2', className)}>
      <Progress
        value={value}
        aria-label={label ?? 'Progress'}
        className={cn('h-2 flex-1', value >= 100 ? 'text-success' : 'text-info')}
      />
      <span className='w-11 text-right text-sm tabular-nums'>{value}%</span>
    </div>
  );
}
