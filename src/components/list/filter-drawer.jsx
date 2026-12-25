'use client';

import { useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { fieldParams } from '@/lib/filter-fields';
import { FilterField } from './filter-field';

const withoutBlanks = (values) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value));

/** Choices stay a draft until "Show results", so several can be set in one go. */
function DrawerBody({ list, onClose, formRef }) {
  const [draft, setDraft] = useState(list.values);
  const isSet = (field) => fieldParams(field).some((key) => draft[key]);
  const change = (patch) => setDraft((current) => withoutBlanks({ ...current, ...patch }));
  const clear = (field) => change(Object.fromEntries(fieldParams(field).map((key) => [key, null])));

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      className='flex min-h-0 flex-1 flex-col outline-none'
      onSubmit={(event) => {
        event.preventDefault();
        list.setValues(draft);
        onClose();
      }}
    >
      <SheetHeader className='border-b px-5 pt-5 pb-4'>
        <SheetTitle className='text-lg'>Filters</SheetTitle>
        <SheetDescription>Choose what you want to see, then press Show results.</SheetDescription>
      </SheetHeader>
      <div className='min-h-0 flex-1 space-y-1 overflow-y-auto px-5'>
        {list.fields.map((field) => (
          <FilterField
            key={field.key}
            field={field}
            values={draft}
            onChange={change}
            onClear={isSet(field) ? () => clear(field) : undefined}
          />
        ))}
      </div>
      <SheetFooter className='flex-row border-t px-5 py-4'>
        <Button
          type='button'
          variant='outline'
          className='h-10 flex-1'
          disabled={!Object.keys(draft).length}
          onClick={() => setDraft({})}
        >
          Reset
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
