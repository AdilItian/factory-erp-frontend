import { FactList } from '@/components/erp/fact-list';
import { StatusBadge } from '@/components/erp/status-badge';
import { Icons } from '@/components/icons';
import { LinkButton } from '@/components/ui/link-button';
import { SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { RecordHistory } from '@/features/activity/components/record-history';
import { recordHref } from '@/lib/record-links';

export function QuickSection({ title, icon, children }) {
  const Icon = Icons[icon];
  return (
    <section>
      <h3 className='mb-2 flex items-center gap-2 font-semibold'>
        <Icon className='text-muted-foreground size-4.5' />
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Each line of an order: what, how many, and how far it has got. `rows`: `{ key, label, value, hint }`. */
export function QuickLines({ rows, emptyMessage }) {
  if (!rows.length) return <p className='text-muted-foreground text-sm'>{emptyMessage}</p>;
  return (
    <ul className='space-y-2'>
      {rows.map((row) => (
        <li
          key={row.key}
          className='bg-muted/60 flex items-center justify-between gap-4 rounded-md px-3 py-2.5 text-sm'
        >
          <span className='min-w-0'>
            <span className='block font-medium'>{row.label}</span>
            {row.hint ? <span className='text-muted-foreground block'>{row.hint}</span> : null}
          </span>
          <span className='shrink-0 font-semibold tabular-nums'>{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

/** The drawer's layout: what it is, what you can do, the facts, the detail, and what happened. */
export function QuickViewFrame({ kind, entity, record, facts, actions, hasHistory, children }) {
  return (
    <>
      <SheetHeader className='gap-1 border-b px-6 pt-5 pb-4'>
        <SheetDescription>{kind}</SheetDescription>
        <div className='flex flex-wrap items-center gap-x-3 gap-y-1 pr-8'>
          <SheetTitle className='text-xl font-bold tracking-tight'>{record.code}</SheetTitle>
          <StatusBadge status={record.status} />
        </div>
        {actions ? (
          <div className='mt-3 flex flex-wrap items-center gap-2 empty:hidden'>{actions}</div>
        ) : null}
      </SheetHeader>
      <div className='min-h-0 flex-1 space-y-7 overflow-y-auto px-6 py-5'>
        <QuickSection title='Summary' icon='info'>
          <FactList facts={facts} />
        </QuickSection>
        {children}
        {hasHistory ? (
          <QuickSection title='History' icon='clock'>
            <RecordHistory entity={entity} id={record.id} />
          </QuickSection>
        ) : null}
      </div>
      <SheetFooter className='border-t px-6 py-4'>
        <LinkButton href={recordHref(entity, record.id)} variant='outline'>
          Open full page
          <Icons.chevronRight className='size-4' />
        </LinkButton>
      </SheetFooter>
    </>
  );
}
