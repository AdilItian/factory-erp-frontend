'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { formatNumber } from '@/lib/format-values';
import { pageNumbers } from '@/lib/page-numbers';
import { ListBottom } from './list-frame';

const SIZES = [10, 20, 50, 100];

function PageSize({ value, onChange }) {
  const sizes = SIZES.includes(value) ? SIZES : [...SIZES, value].toSorted((a, b) => a - b);
  const items = sizes.map((size) => ({ value: String(size), label: `${size} rows` }));

  return (
    <Select items={items} value={String(value)} onValueChange={(next) => onChange(Number(next))}>
      <SelectTrigger aria-label='Rows on each page' className='hidden h-9 w-28 sm:flex'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PageButtons({ page, pageCount, onPageChange }) {
  return (
    <ul className='hidden items-center gap-1 md:flex'>
      {pageNumbers(page, pageCount).map((entry) =>
        typeof entry === 'number' ? (
          <li key={entry}>
            <Button
              type='button'
              variant='ghost'
              className='text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:text-primary h-9 min-w-9 px-2 tabular-nums aria-[current=page]:font-semibold'
              aria-label={`Page ${entry}`}
              aria-current={entry === page ? 'page' : undefined}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </Button>
          </li>
        ) : (
          <li key={entry} aria-hidden className='text-muted-foreground px-1'>
            …
          </li>
        )
      )}
    </ul>
  );
}

function PageSteps({ page, pageCount, onPageChange }) {
  return (
    <nav aria-label='Pages' className='flex items-center gap-2'>
      <Button
        type='button'
        variant='ghost'
        className='h-9'
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <Icons.chevronLeft className='size-4' />
        <span className='max-sm:sr-only'>Previous</span>
      </Button>
      <PageButtons page={page} pageCount={pageCount} onPageChange={onPageChange} />
      <span className='text-sm tabular-nums md:hidden'>
        {page} of {pageCount}
      </span>
      <Button
        type='button'
        variant='ghost'
        className='h-9'
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        <span className='max-sm:sr-only'>Next</span>
        <Icons.chevronRight className='size-4' />
      </Button>
    </nav>
  );
}

/** How many there are, how many to show, and the pages. The bottom of every list. */
export function ListPagination({ total, page, pageCount, perPage, onPageChange, onPerPageChange }) {
  const first = (page - 1) * perPage + 1;
  const last = Math.min(page * perPage, total);

  return (
    <ListBottom>
      <p className='text-muted-foreground text-sm tabular-nums' aria-live='polite'>
        <span className='max-sm:hidden'>Showing </span>
        <span className='text-foreground font-medium'>
          {formatNumber(first)} to {formatNumber(last)}
        </span>{' '}
        of <span className='text-foreground font-medium'>{formatNumber(total)}</span>
      </p>
      <div className='flex items-center gap-3'>
        {total > SIZES[0] ? <PageSize value={perPage} onChange={onPerPageChange} /> : null}
        {pageCount > 1 ? (
          <PageSteps page={page} pageCount={pageCount} onPageChange={onPageChange} />
        ) : null}
      </div>
    </ListBottom>
  );
}
