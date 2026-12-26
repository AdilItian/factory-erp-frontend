import { BackLink } from '@/components/erp/back-link';
import { FactList } from '@/components/erp/fact-list';
import { Panel } from '@/components/erp/panel';
import { QueryState } from '@/components/erp/query-state';
import { StatusBadge } from '@/components/erp/status-badge';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { RecordHistory } from '@/features/activity/components/record-history';

/**
 * Frame for one record: title, status and actions, the content, and a summary that stays beside it.
 * `header(record)` returns `{ title, description, status, actions }`, `facts(record)` the summary.
 * `printable` adds a Print button. Give `entity` when its activity is recorded, to show the history too.
 */
export function DetailPage({
  query,
  backHref,
  backLabel,
  header,
  facts,
  entity,
  printable = false,
  children
}) {
  const record = query.data;
  const { title, description, status, actions } = record ? header(record) : {};

  return (
    <PageContainer>
      <BackLink href={backHref}>{backLabel}</BackLink>
      <QueryState query={query}>
        {record ? (
          <div className='@container space-y-5'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                <Heading title={title} />
                {status ? <StatusBadge status={status} /> : null}
                {description ? (
                  <p className='text-muted-foreground w-full text-sm'>{description}</p>
                ) : null}
              </div>
              <div className='flex flex-wrap items-center gap-2 print:hidden'>
                {printable ? (
                  <Button variant='outline' onClick={() => window.print()}>
                    <Icons.print className='size-4' />
                    Print
                  </Button>
                ) : null}
                {actions}
              </div>
            </div>
            <div className='grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_18rem]'>
              <aside className='grid min-w-0 gap-5 @4xl:sticky @4xl:top-18 @4xl:order-last'>
                <Panel title='Summary'>
                  <FactList facts={facts(record)} className='px-5 pb-3' />
                </Panel>
                {entity ? (
                  <Panel title='History' className='hidden @4xl:flex' padded>
                    <RecordHistory entity={entity} id={record.id} />
                  </Panel>
                ) : null}
              </aside>
              <div className='min-w-0 space-y-5'>{children(record)}</div>
            </div>
          </div>
        ) : null}
      </QueryState>
    </PageContainer>
  );
}
