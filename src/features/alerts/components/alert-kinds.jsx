'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { KIND_ICONS } from './alert-list';

const KINDS = [
  { kind: 'LATE_ORDER', label: 'Late orders' },
  { kind: 'SHORTAGE', label: 'Materials short' },
  { kind: 'LOW_STOCK', label: 'Running low' },
  { kind: 'LATE_PURCHASE', label: 'Late deliveries' },
  { kind: 'OVERDUE_INVOICE', label: 'Late payments' }
];

function KindTile({ label, count, Icon, isChosen, onChoose }) {
  return (
    <button
      type='button'
      aria-pressed={isChosen}
      disabled={!count}
      onClick={onChoose}
      className={cn(
        'bg-card hover:bg-muted focus-visible:ring-ring/50 min-w-0 rounded-lg border p-3 text-left shadow-sm transition-colors outline-none focus-visible:ring-[3px]',
        'disabled:text-muted-foreground disabled:pointer-events-none',
        isChosen && 'border-primary ring-primary ring-1'
      )}
    >
      <span className='flex items-center justify-between gap-2'>
        <span className='text-2xl font-semibold tabular-nums'>{count}</span>
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-md',
            isChosen ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
          )}
        >
          <Icon className='size-4.5' />
        </span>
      </span>
      <span className='text-muted-foreground mt-1 block truncate text-sm'>{label}</span>
    </button>
  );
}

/** How many alerts there are of each kind. Pressing one shows only that kind; again shows all. */
export function AlertKinds({ alerts, chosen, onChoose }) {
  const countOf = (kind) => alerts.filter((alert) => alert.kind === kind).length;

  return (
    <div
      role='group'
      aria-label='Show one kind of alert'
      className='grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6'
    >
      <KindTile
        label='All alerts'
        count={alerts.length}
        Icon={Icons.notification}
        isChosen={!chosen}
        onChoose={() => onChoose(null)}
      />
      {KINDS.map(({ kind, label }) => (
        <KindTile
          key={kind}
          label={label}
          count={countOf(kind)}
          Icon={KIND_ICONS[kind]}
          isChosen={chosen === kind}
          onChoose={() => onChoose(chosen === kind ? null : kind)}
        />
      ))}
    </div>
  );
}
