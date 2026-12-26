import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { activeChips } from '@/lib/filter-fields';

function Chip({ text, onRemove }) {
  return (
    <li>
      <Button
        type='button'
        variant='secondary'
        size='sm'
        className='h-8 max-w-full rounded-md pr-2 pl-3 font-normal'
        aria-label={`Remove filter ${text}`}
        onClick={onRemove}
      >
        <span className='truncate'>{text}</span>
        <Icons.close className='size-3.5' />
      </Button>
    </li>
  );
}

/** What the list is narrowed to. Each one can be removed on its own, or all at once. */
export function FilterChips({ list }) {
  const chips = activeChips(list.fields, list.values);
  const search = list.search.trim();
  if (!chips.length && !search) return null;

  return (
    <div className='flex flex-wrap items-center gap-2 px-3 py-2 sm:px-5 print:hidden'>
      <span className='text-muted-foreground text-sm'>Showing only</span>
      <ul className='contents' aria-label='Active filters'>
        {search ? <Chip text={`Search: ${search}`} onRemove={() => list.setSearch('')} /> : null}
        {chips.map((chip) => (
          <Chip
            key={chip.id}
            text={chip.text}
            onRemove={() => list.setValues({ ...list.values, ...chip.patch })}
          />
        ))}
      </ul>
      <Button type='button' variant='link' size='sm' className='h-8 px-1' onClick={list.clearAll}>
        Clear all
      </Button>
    </div>
  );
}
