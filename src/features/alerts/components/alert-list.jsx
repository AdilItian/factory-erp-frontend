'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { recordHref } from '@/lib/record-links';
import { cn } from '@/lib/utils';

export const KIND_ICONS = {
  LATE_ORDER: Icons.clock,
  SHORTAGE: Icons.warning,
  LOW_STOCK: Icons.boxes,
  LATE_PURCHASE: Icons.gatePass,
  OVERDUE_INVOICE: Icons.billing
};

/** Alerts this role can act on. Someone who cannot open the record is not shown it. */
export function useVisibleAlerts(alerts = []) {
  const { role } = useDemoRole();
  return alerts.filter((alert) => canOpenPath(role.id, recordHref(alert.entity, alert.entityId)));
}

export function AlertList({ alerts, onSelect }) {
  return (
    <ul className='space-y-1 p-2'>
      {alerts.map((alert) => {
        const Icon = KIND_ICONS[alert.kind] ?? Icons.warning;
        return (
          <li key={alert.id}>
            <Link
              href={recordHref(alert.entity, alert.entityId)}
              onClick={onSelect}
              className='hover:bg-muted/60 flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors'
            >
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-md',
                  alert.severity === 'HIGH'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-warning/10 text-warning'
                )}
              >
                <Icon className='size-4.5' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className='block text-sm font-medium'>{alert.title}</span>
                <span className='text-muted-foreground block text-sm'>{alert.message}</span>
              </span>
              <Icons.chevronRight className='text-muted-foreground mt-2.5 size-4 shrink-0' />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
