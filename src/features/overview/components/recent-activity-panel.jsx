'use client';

import { Panel } from '@/components/erp/panel';
import { Icons } from '@/components/icons';
import { LinkButton } from '@/components/ui/link-button';
import { useActivityQuery } from '@/features/activity/api/queries';
import { useOpenRecord } from '@/hooks/use-open-record';
import { formatTime } from '@/lib/format-values';

const SHOWN = 6;
const ENTITY_ICONS = {
  salesOrders: Icons.salesOrder,
  workOrders: Icons.production,
  purchaseOrders: Icons.purchaseOrder,
  items: Icons.boxes,
  posSales: Icons.billing
};

/** The last things people did. Each row opens the record it is about. */
export function RecentActivityPanel({ className }) {
  const { data } = useActivityQuery({ limit: SHOWN });
  const { open } = useOpenRecord();

  return (
    <Panel
      title='Recent activity'
      action={
        <LinkButton
          href='/dashboard/activity'
          variant='ghost'
          size='sm'
          className='text-primary hover:text-primary -mr-3'
        >
          See all
        </LinkButton>
      }
      className={className}
    >
      <ul className='space-y-1.5 px-3 pb-3'>
        {(data?.items ?? []).map((row) => {
          const Icon = ENTITY_ICONS[row.entity] ?? Icons.clock;
          return (
            <li key={row.id}>
              <button
                type='button'
                onClick={() => open(row.entity, row.entityId)}
                className='bg-muted/50 hover:bg-muted focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm focus-visible:ring-2 focus-visible:outline-none'
              >
                <Icon className='text-muted-foreground size-5 shrink-0' />
                <span className='min-w-0 flex-1'>
                  <span className='line-clamp-2 font-medium'>{row.message}</span>
                  <span className='text-muted-foreground block text-xs'>
                    {row.actor}, {formatTime(row.at)}
                  </span>
                </span>
                <Icons.chevronRight className='text-muted-foreground size-4 shrink-0' />
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
