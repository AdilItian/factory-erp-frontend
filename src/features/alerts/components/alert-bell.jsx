'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAlertsQuery } from '../api/queries';
import { AlertList, useVisibleAlerts } from './alert-list';

const SHOWN = 6;

export function AlertBell() {
  const [open, setOpen] = useState(false);
  const { data } = useAlertsQuery();
  const alerts = useVisibleAlerts(data);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant='ghost' size='icon' className='relative' />}
        aria-label={`Alerts, ${alerts.length} open`}
      >
        <Icons.notification className='size-4.5' />
        {alerts.length ? (
          <span className='bg-destructive text-destructive-foreground absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-sm px-1 text-xs font-semibold tabular-nums'>
            {alerts.length}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align='end' className='w-88 p-0'>
        <p className='px-5 pt-4 pb-2 text-sm font-semibold'>Needs attention</p>
        {alerts.length ? (
          <AlertList alerts={alerts.slice(0, SHOWN)} onSelect={() => setOpen(false)} />
        ) : (
          <p className='text-muted-foreground px-4 py-6 text-sm'>Nothing needs attention today.</p>
        )}
        <div className='border-t p-2'>
          <LinkButton
            href='/dashboard/alerts'
            variant='ghost'
            size='sm'
            className='w-full'
            onClick={() => setOpen(false)}
          >
            See all alerts
          </LinkButton>
        </div>
      </PopoverContent>
    </Popover>
  );
}
