'use client';

import { useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetFooter } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { chosenText, fieldParams } from '@/lib/filter-fields';
import { FilterMenu } from './filter-menu';
import { FilterPage } from './filter-page';

const withoutBlanks = (values) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value));

const cleared = (field) => Object.fromEntries(fieldParams(field).map((key) => [key, null]));

/**
 * Two levels: the list of filters, then one page for the filter that was opened.
 * Choices stay a draft until "Show results", so several can be set in one go.
 */
function DrawerBody({ list, onClose, formRef }) {
  const [draft, setDraft] = useState(list.values);
  const [openKey, setOpenKey] = useState(null);
  const [lastKey, setLastKey] = useState(null);
  const onlyField = list.fields.length === 1 && list.fields[0].type !== 'yes';
  const field = onlyField ? list.fields[0] : list.fields.find(({ key }) => key === openKey);
  const change = (patch) => setDraft((current) => withoutBlanks({ ...current, ...patch }));

  const goBack = () => {
    setLastKey(openKey);
    setOpenKey(null);
  };

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      className='flex min-h-0 flex-1 flex-col overflow-hidden outline-none'
      onSubmit={(event) => {
        event.preventDefault();
        list.setValues(draft);
        onClose();
      }}
    >
      {field ? (
        <FilterPage
          key={field.key}
          field={field}
          values={draft}
          onChange={change}
          onBack={onlyField ? undefined : goBack}
        />
      ) : (
        <FilterMenu
          fields={list.fields}
          values={draft}
          onChange={change}
          onOpen={setOpenKey}
          returnedFrom={lastKey}
        />
      )}
      <SheetFooter className='flex-row border-t px-5 py-4'>
        <Button
          type='button'
          variant='outline'
          className='h-10 flex-1'
          disabled={field ? !chosenText(field, draft) : !Object.keys(draft).length}
          onClick={() => (field ? change(cleared(field)) : setDraft({}))}
        >
          {field ? 'Clear' : 'Reset all'}
        </Button>
        <Button type='submit' className='h-10 flex-1'>
          Show results
        </Button>
      </SheetFooter>
    </form>
  );
}

/** `compact` leaves only the icon and the count on a phone, where space is short. */
export function FilterDrawer({ list, activeCount, compact = false }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef(null);

  return (
    <>
      <Button type='button' variant='outline' className='h-10' onClick={() => setOpen(true)}>
        <Icons.adjustments className='size-4' />
        <span className={cn(compact && 'max-sm:sr-only')}>Filters</span>
        {activeCount ? <Badge className='tabular-nums'>{activeCount}</Badge> : null}
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent initialFocus={formRef} className='w-full gap-0 p-0 sm:max-w-md'>
          <DrawerBody formRef={formRef} list={list} onClose={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
