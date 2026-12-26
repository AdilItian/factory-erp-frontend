import { Badge } from '@/components/ui/badge';
import { formatEnumLabel } from '@/lib/entity';
import { cn } from '@/lib/utils';

const TONES = {
  neutral: 'bg-muted text-muted-foreground',
  active: 'bg-info/10 text-info',
  good: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  bad: 'bg-destructive/10 text-destructive'
};

const STATUS = {
  DRAFT: { tone: 'neutral' },
  CONFIRMED: { tone: 'active' },
  RELEASED: { tone: 'active', label: 'Ready to start' },
  IN_PROGRESS: { tone: 'active', label: 'In progress' },
  PARTIALLY_RECEIVED: { tone: 'warning', label: 'Partly received' },
  PARTIALLY_DELIVERED: { tone: 'warning', label: 'Partly delivered' },
  PARTIALLY_PAID: { tone: 'warning', label: 'Partly paid' },
  REQUESTED: { tone: 'warning', label: 'Waiting for store' },
  PARTLY_ISSUED: { tone: 'warning', label: 'Partly issued' },
  DECLINED: { tone: 'bad' },
  RECEIVED: { tone: 'good' },
  DELIVERED: { tone: 'good' },
  COMPLETED: { tone: 'good' },
  POSTED: { tone: 'good' },
  ISSUED: { tone: 'active' },
  PAID: { tone: 'good' },
  UNPAID: { tone: 'neutral' },
  OVERDUE: { tone: 'bad' },
  ON_TRACK: { tone: 'good', label: 'On track' },
  AT_RISK: { tone: 'warning', label: 'At risk' },
  LATE: { tone: 'bad', label: 'Late' },
  NOT_PLANNED: { tone: 'warning', label: 'Not planned' },
  USED: { tone: 'neutral', label: 'Used' },
  IN_STOCK: { tone: 'good', label: 'In stock' },
  ON_ORDER: { tone: 'warning', label: 'On its way' },
  NOT_ORDERED: { tone: 'bad', label: 'Not ordered' },
  OK: { tone: 'good', label: 'Enough' },
  LOW: { tone: 'warning', label: 'Running low' },
  SHORT: { tone: 'bad', label: 'Short' },
  REFUNDED: { tone: 'neutral' },
  VOIDED: { tone: 'bad' },
  CLOSED: { tone: 'neutral' },
  CANCELLED: { tone: 'bad' }
};

/** Every status in the system, in one place, so a colour always means the same thing. */
export function StatusBadge({ status, className }) {
  const { tone = 'neutral', label } = STATUS[status] ?? {};
  return (
    <Badge variant='outline' className={cn('gap-1.5 border-transparent', TONES[tone], className)}>
      <span aria-hidden className='size-1.5 rounded-full bg-current' />
      {label ?? formatEnumLabel(status)}
    </Badge>
  );
}
