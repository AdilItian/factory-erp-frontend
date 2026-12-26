import { Icons } from '@/components/icons';
import { formatDay } from '@/lib/format-values';
import { cn } from '@/lib/utils';

export function DueLabel({ day, isLate = false }) {
  return (
    <span className={cn('flex items-center gap-1.5', isLate && 'text-destructive font-medium')}>
      <Icons.calendar className='size-4' />
      {isLate ? `Late, was due ${formatDay(day)}` : `Due ${formatDay(day)}`}
    </span>
  );
}
