'use client';

import { useEffect, useRef } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { chosenText } from '@/lib/filter-fields';
import { FilterField } from './filter-field';

const HINTS = {
  choice: 'Choose one or more.',
  date: 'Pick a period, or set your own dates.',
  number: 'Fill in one side or both.'
};

/** Second level of the drawer: one filter with the whole height to itself. */
export function FilterPage({ field, values, onChange, onBack }) {
  const backRef = useRef(null);
  useEffect(() => backRef.current?.focus(), []);

  return (
    <div className='animate-in fade-in-0 slide-in-from-right-6 flex min-h-0 flex-1 flex-col duration-200 motion-reduce:animate-none'>
      <SheetHeader className='border-b px-5 pt-4 pb-4'>
        {onBack ? (
          <Button
            ref={backRef}
            type='button'
            variant='ghost'
            size='sm'
            className='text-muted-foreground -ml-2 self-start pl-1.5'
            onClick={onBack}
          >
            <Icons.chevronLeft className='size-4' />
            All filters
          </Button>
        ) : null}
        <SheetTitle className='text-lg'>{field.label}</SheetTitle>
        <SheetDescription className='truncate'>
          {chosenText(field, values) || HINTS[field.type]}
        </SheetDescription>
      </SheetHeader>
      <div className='min-h-0 flex-1 overflow-y-auto px-5'>
        <FilterField field={field} values={values} onChange={onChange} />
      </div>
    </div>
  );
}
