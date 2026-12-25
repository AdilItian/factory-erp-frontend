'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { activeChips } from '@/lib/filter-fields';
import { FilterDrawer } from './filter-drawer';
import { ListTop } from './list-frame';

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className='relative min-w-0 flex-1 sm:max-w-sm'>
      <Icons.search className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2' />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className='border-border bg-muted/50 hover:border-input focus-visible:bg-card h-10 pr-10 pl-9 transition-colors'
      />
      {value ? (
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Clear search'
          className='absolute top-1 right-1 size-8'
          onClick={() => onChange('')}
        >
          <Icons.close className='size-4' />
        </Button>
      ) : null}
    </div>
  );
}

/** Search and the Filters button: the top of a list, or a bar of its own above a board. */
export function ListToolbar({ list, searchPlaceholder = 'Search…', layout, alone, children }) {
  const chips = activeChips(list.fields, list.values);

  return (
    <ListTop alone={alone}>
      <SearchBox value={list.search} onChange={list.setSearch} placeholder={searchPlaceholder} />
      {list.fields.length ? (
        <FilterDrawer list={list} activeCount={chips.length} compact={Boolean(layout)} />
      ) : null}
      {children}
      {layout}
    </ListTop>
  );
}
