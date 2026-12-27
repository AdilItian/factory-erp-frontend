'use client';

import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { Icons } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const SEARCH_FROM = 10;

function Choices({ choices, value, onChange, label }) {
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const shown = choices.filter((choice) => choice.label.toLowerCase().includes(needle));

  function toggle(id) {
    // Kept in the order offered, so sizes stay small to large however they were picked.
    const chosen = value.includes(id) ? value.filter((entry) => entry !== id) : [...value, id];
    onChange(choices.map((choice) => choice.value).filter((entry) => chosen.includes(entry)));
  }

  return (
    <div className='space-y-3'>
      {choices.length > SEARCH_FROM ? (
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Search…'
          aria-label={`Search ${label.toLowerCase()}`}
        />
      ) : null}
      <div className='flex flex-wrap gap-2'>
        {shown.map((choice) => {
          const isChosen = value.includes(choice.value);
          return (
            <button
              key={choice.value}
              type='button'
              aria-pressed={isChosen}
              onClick={() => toggle(choice.value)}
              className={cn(
                'flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors',
                isChosen ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent'
              )}
            >
              {isChosen ? <Icons.check className='size-4' /> : null}
              {choice.label}
            </button>
          );
        })}
      </div>
      {shown.length ? null : <p className='text-muted-foreground text-sm'>Nothing to choose.</p>}
    </div>
  );
}

/** Picks several records of another list, such as the sizes in a size set. */
export function SetupLinksPicker({ field, choices, control, error }) {
  return (
    <fieldset className='space-y-3'>
      <legend className='text-sm font-medium'>
        {field.required ? field.label : `${field.label} (optional)`}
      </legend>
      <Controller
        name={field.name}
        control={control}
        render={({ field: { value, onChange } }) => (
          <Choices choices={choices} value={value} onChange={onChange} label={field.label} />
        )}
      />
      {error ? <p className='text-destructive text-xs'>{error.message}</p> : null}
    </fieldset>
  );
}
