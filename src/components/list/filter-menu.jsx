'use client';

import { useEffect, useRef } from 'react';
import { Icons } from '@/components/icons';
import { SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { chosenText } from '@/lib/filter-fields';
import { cn } from '@/lib/utils';

const ROW =
  'hover:bg-muted/60 focus-visible:ring-ring/50 flex min-h-14 w-full items-center gap-3 rounded-md px-3 py-2 text-left outline-none transition-colors focus-visible:ring-[3px]';

function SwitchRow({ field, checked, onChange }) {
  return (
    <label className={cn(ROW, 'cursor-pointer')}>
      <span className='min-w-0 flex-1 text-sm font-medium'>{field.label}</span>
      <Switch
        checked={checked}
        onCheckedChange={(next) => onChange({ [field.key]: next ? 'true' : null })}
      />
    </label>
  );
}

function OpenRow({ field, chosen, onOpen, buttonRef }) {
  return (
    <button ref={buttonRef} type='button' className={ROW} onClick={() => onOpen(field.key)}>
      <span className='min-w-0 flex-1'>
        <span className='block text-sm font-medium'>{field.label}</span>
        <span
          className={cn(
            'block truncate text-sm',
            chosen ? 'text-primary font-medium' : 'text-muted-foreground'
          )}
        >
          {chosen || 'Any'}
        </span>
      </span>
      <Icons.chevronRight className='text-muted-foreground size-4 shrink-0' />
    </button>
  );
}

/** First level of the drawer: every filter, with what is chosen in it. */
export function FilterMenu({ fields, values, onChange, onOpen, returnedFrom }) {
  const returnedRef = useRef(null);
  useEffect(() => returnedRef.current?.focus(), []);

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col',
        returnedFrom &&
          'animate-in fade-in-0 slide-in-from-left-6 duration-200 motion-reduce:animate-none'
      )}
    >
      <SheetHeader className='border-b px-5 pt-5 pb-4'>
        <SheetTitle className='text-lg'>Filters</SheetTitle>
        <SheetDescription>Open a filter to choose what you want to see.</SheetDescription>
      </SheetHeader>
      <ul className='min-h-0 flex-1 space-y-1 overflow-y-auto p-2'>
        {fields.map((field) => (
          <li key={field.key}>
            {field.type === 'yes' ? (
              <SwitchRow field={field} checked={values[field.key] === 'true'} onChange={onChange} />
            ) : (
              <OpenRow
                field={field}
                chosen={chosenText(field, values)}
                onOpen={onOpen}
                buttonRef={field.key === returnedFrom ? returnedRef : undefined}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
