'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAlertsQuery } from '@/features/alerts/api/queries';
import { AlertList, useVisibleAlerts } from '@/features/alerts/components/alert-list';
import { useMyNotificationsQuery } from '../api/queries';
import { NotificationList } from './notification-list';

const SHOWN = 5;

function Footer({ href, children, onClick }) {
  return (
    <LinkButton href={href} variant='ghost' size='sm' className='w-full' onClick={onClick}>
      {children}
    </LinkButton>
  );
}

const Empty = ({ children }) => (
  <p className='text-muted-foreground px-5 py-6 text-sm'>{children}</p>
);

/** Messages for you first, then problems the system found. The number counts new messages. */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data } = useMyNotificationsQuery();
  const messages = data?.items ?? [];
  const unread = messages.filter((row) => !row.readAt).length;
  const alerts = useVisibleAlerts(useAlertsQuery().data);
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant='ghost' size='icon' className='relative' />}
        aria-label={`Messages, ${unread} new`}
      >
        <Icons.notification className='size-4.5' />
        {unread ? (
          <span className='bg-destructive text-destructive-foreground absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-sm px-1 text-xs font-semibold tabular-nums'>
            {unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align='end' className='w-96 max-w-[calc(100vw-1.5rem)] p-0'>
        <Tabs defaultValue='messages' className='gap-0'>
          <div className='px-3 pt-3'>
            <TabsList className='w-full'>
              <TabsTrigger value='messages'>For you ({unread})</TabsTrigger>
              <TabsTrigger value='alerts'>Alerts ({alerts.length})</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value='messages'>
            {messages.length ? (
              <NotificationList rows={messages.slice(0, SHOWN)} onSelect={close} />
            ) : (
              <Empty>No messages yet.</Empty>
            )}
            <div className='p-2 pt-0'>
              <Footer href='/dashboard/inbox' onClick={close}>
                Open inbox
              </Footer>
            </div>
          </TabsContent>
          <TabsContent value='alerts'>
            {alerts.length ? (
              <AlertList alerts={alerts.slice(0, SHOWN)} onSelect={close} />
            ) : (
              <Empty>Nothing needs attention today.</Empty>
            )}
            <div className='p-2 pt-0'>
              <Footer href='/dashboard/alerts' onClick={close}>
                See all alerts
              </Footer>
            </div>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
