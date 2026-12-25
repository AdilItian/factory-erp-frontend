'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

function move(list, from, to) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** The stations a product goes through, in order. Every product can have its own route. */
export function BomRoutingEditor({ stationOptions, route, onChange }) {
  const [nextId, setNextId] = useState('');
  const labelOf = (id) => stationOptions.find((option) => option.value === id)?.label ?? id;

  function addStation() {
    if (!nextId) return;
    onChange([...route, nextId]);
    setNextId('');
  }

  return (
    <section className='bg-card/40 overflow-hidden rounded-xl border'>
      <div className='bg-muted/25 border-b px-4 py-3'>
        <h3 className='text-sm font-semibold'>Route through the factory</h3>
        <p className='text-muted-foreground mt-0.5 text-xs'>
          Add the stations in the order this product visits them. Leave empty to use every station.
        </p>
      </div>
      <div className='flex items-center gap-2 p-4'>
        <Select items={stationOptions} value={nextId || null} onValueChange={setNextId}>
          <SelectTrigger aria-label='Station to add' className='flex-1'>
            <SelectValue placeholder='Choose a station' />
          </SelectTrigger>
          <SelectContent>
            {stationOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type='button' variant='outline' onClick={addStation} disabled={!nextId}>
          Add station
        </Button>
      </div>
      {route.length ? (
        <ol className='space-y-1 py-2'>
          {route.map((id, index) => (
            <li key={`${id}-${index}`} className='flex items-center gap-2 px-4 py-2'>
              <span className='text-muted-foreground w-5 text-sm tabular-nums'>{index + 1}</span>
              <span className='flex-1 text-sm font-medium'>{labelOf(id)}</span>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='size-8'
                aria-label={`Move ${labelOf(id)} earlier`}
                disabled={index === 0}
                onClick={() => onChange(move(route, index, index - 1))}
              >
                <Icons.chevronUp className='size-4' />
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='size-8'
                aria-label={`Move ${labelOf(id)} later`}
                disabled={index === route.length - 1}
                onClick={() => onChange(move(route, index, index + 1))}
              >
                <Icons.chevronDown className='size-4' />
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='size-8'
                aria-label={`Remove ${labelOf(id)}`}
                onClick={() => onChange(route.filter((_, position) => position !== index))}
              >
                <Icons.trash className='size-4' />
              </Button>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
