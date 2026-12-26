'use client';

import { Panel } from '@/components/erp/panel';
import { LinkButton } from '@/components/ui/link-button';
import { useMyNotificationsQuery } from '../api/queries';
import { NotificationList } from './notification-list';

const SHOWN = 5;

/** What colleagues are waiting for you to do. */
export function ToDoPanel({ className }) {
  const { data } = useMyNotificationsQuery();
  const rows = (data?.items ?? []).filter((row) => row.isToDo);

  return (
    <Panel
      title={rows.length ? `Waiting for you (${rows.length})` : 'Waiting for you'}
      description='A colleague needs you for these. Each one leaves the list when it is done.'
      action={
        <LinkButton
          href='/dashboard/inbox'
          variant='ghost'
          size='sm'
          className='text-primary hover:text-primary -mr-3'
        >
          Open inbox
        </LinkButton>
      }
      className={className}
    >
      {rows.length ? (
        <NotificationList rows={rows.slice(0, SHOWN)} />
      ) : (
        <p className='text-muted-foreground px-5 pt-1 pb-5 text-sm'>
          Nobody is waiting for you. New work shows up here by itself.
        </p>
      )}
    </Panel>
  );
}
