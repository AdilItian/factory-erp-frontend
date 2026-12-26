'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { formatTime } from '@/lib/format-values';
import { recordHref } from '@/lib/record-links';
import { cn } from '@/lib/utils';
import { useMarkReadMutation } from '../api/mutations';

const KIND_ICONS = {
  PLAN_ORDER: Icons.salesOrder,
  ISSUE_MATERIALS: Icons.min,
  PARTLY_ISSUED: Icons.boxes,
  COLLECT_MATERIALS: Icons.boxes,
  BUY_MATERIALS: Icons.purchaseOrder,
  WAITING_FOR_PURCHASE: Icons.clock,
  EXPECT_DELIVERY: Icons.gatePass,
  GOODS_ARRIVED: Icons.mrn,
  PAY_SUPPLIER: Icons.billing,
  DELIVER_ORDER: Icons.package,
  COLLECT_PAYMENT: Icons.billing,
  CUSTOMER_PAID: Icons.circleCheck,
  REQUEST_CLOSED: Icons.circleCheck,
  REQUEST_DECLINED: Icons.circleX,
  REQUEST_CANCELLED: Icons.circleX
};

/** Messages from colleagues. Each one opens the record it is about and counts as read. */
export function NotificationList({ rows, onSelect }) {
  const { mutate: markRead } = useMarkReadMutation();

  return (
    <ul className='space-y-1 p-2'>
      {rows.map((row) => {
        const Icon = KIND_ICONS[row.kind] ?? Icons.notification;
        return (
          <li key={row.id}>
            <Link
              href={recordHref(row.entity, row.entityId)}
              onClick={() => {
                if (!row.readAt) markRead(row.id);
                onSelect?.();
              }}
              className='hover:bg-muted/60 flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors'
            >
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-md',
                  row.isToDo ? 'bg-accent text-primary' : 'bg-muted text-muted-foreground'
                )}
              >
                <Icon className='size-4.5' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className={cn('block text-sm', row.readAt ? 'font-medium' : 'font-bold')}>
                  {row.title}
                </span>
                <span className='text-muted-foreground block text-sm'>{row.message}</span>
                <span className='text-muted-foreground mt-0.5 block text-xs'>
                  {row.from}, {formatTime(row.at)}
                </span>
              </span>
              {row.readAt ? null : (
                <span className='bg-primary mt-2 size-2 shrink-0 rounded-full'>
                  <span className='sr-only'>New</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
