'use client';

import { Panel } from '@/components/erp/panel';
import { QueryState } from '@/components/erp/query-state';
import PageContainer from '@/components/layout/page-container';
import LoadingButton from '@/components/ui/loading-button';
import { cn } from '@/lib/utils';
import { useMarkAllReadMutation } from '../api/mutations';
import { useMyNotificationsQuery } from '../api/queries';
import { NotificationList } from './notification-list';

export default function InboxPage() {
  const query = useMyNotificationsQuery();
  const { mutate: markAllRead, isPending } = useMarkAllReadMutation();
  const rows = query.data?.items ?? [];
  const groups = [
    {
      title: 'Waiting for you',
      description: 'Someone needs you to do this next.',
      rows: rows.filter((row) => row.isToDo)
    },
    {
      title: 'Good to know',
      description: 'Finished, or in the hands of a colleague.',
      rows: rows.filter((row) => !row.isToDo)
    }
  ].filter((group) => group.rows.length);

  return (
    <PageContainer
      pageTitle='Inbox'
      pageDescription='Messages from colleagues. The system sends them when work reaches you.'
      pageHeaderAction={
        rows.some((row) => !row.readAt) ? (
          <LoadingButton
            type='button'
            variant='outline'
            isLoading={isPending}
            onClick={() => markAllRead()}
          >
            Mark all as read
          </LoadingButton>
        ) : null
      }
    >
      <QueryState
        query={query}
        isEmpty={!rows.length}
        emptyMessage='No messages yet. You are told here as soon as a colleague needs you.'
      >
        <div className={cn('grid items-start gap-4', groups.length > 1 && 'lg:grid-cols-2')}>
          {groups.map((group) => (
            <Panel
              key={group.title}
              title={`${group.title} (${group.rows.length})`}
              description={group.description}
            >
              <NotificationList rows={group.rows} />
            </Panel>
          ))}
        </div>
      </QueryState>
    </PageContainer>
  );
}
