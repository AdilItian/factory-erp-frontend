'use client';

import dynamic from 'next/dynamic';
import { useQueryState } from 'nuqs';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useDemoRole } from '@/features/demo-mode/utils/use-demo-role';
import { canOpenPath } from '@/lib/access';
import { QUICK_VIEW_ENTITIES, QUICK_VIEW_PARAM } from '@/lib/quick-view';
import { recordHref } from '@/lib/record-links';

/** Loaded on first use, so pages do not carry the detail of every kind of record. */
const RecordView = dynamic(() => import('./order-views').then((module) => module.RecordView), {
  ssr: false
});

/** The record named in the URL, in a drawer over the current page. Open one with `useOpenRecord`. */
export function QuickView() {
  const { role } = useDemoRole();
  const [view, setView] = useQueryState(QUICK_VIEW_PARAM);
  const [entity, id] = view?.split(':') ?? [];
  const isKnown = Boolean(id) && QUICK_VIEW_ENTITIES.includes(entity);
  const isOpen = isKnown && canOpenPath(role.id, recordHref(entity, id));

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (open ? null : void setView(null))}>
      <SheetContent className='w-full gap-0 p-0 sm:max-w-lg'>
        {isOpen ? <RecordView key={view} entity={entity} id={id} /> : null}
      </SheetContent>
    </Sheet>
  );
}
