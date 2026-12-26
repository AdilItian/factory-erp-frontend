'use client';

import { useRef } from 'react';
import { FilterChips } from '@/components/list/filter-chips';
import { ListBody } from '@/components/list/list-frame';
import { ListPagination } from '@/components/list/list-pagination';
import { LayoutSwitch, useListLayout } from '@/components/list/layout-switch';
import { ListToolbar } from '@/components/list/list-toolbar';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { cn } from '@/lib/utils';

function ListError({ query }) {
  return (
    <div className='text-destructive px-5 py-8 text-sm'>
      {getApiErrorMessage(query.error, 'Failed to load')}{' '}
      <button type='button' className='underline' onClick={() => query.refetch()}>
        Try again
      </button>
    </div>
  );
}

function ListEmpty({ list, message }) {
  const isNarrowed = Boolean(list.search.trim()) || Object.keys(list.values).length > 0;

  return (
    <div className='flex flex-col items-center gap-3 px-4 py-14 text-center'>
      <p className='text-muted-foreground'>
        {isNarrowed ? 'Nothing matches what you chose.' : message}
      </p>
      {isNarrowed ? (
        <Button type='button' variant='outline' onClick={list.clearAll}>
          Clear all filters
        </Button>
      ) : null}
    </div>
  );
}

function PastLastPage({ onBack }) {
  return (
    <div className='flex flex-col items-center gap-3 px-4 py-14 text-center'>
      <p className='text-muted-foreground'>There is nothing on this page any more.</p>
      <Button type='button' variant='outline' onClick={onBack}>
        Go to the last page
      </Button>
    </div>
  );
}

/**
 * The frame of every list, drawn as one card: search and filters on top, the rows, paging below.
 * The top and the bottom stay in view while the rows scroll between them.
 * Give a `board` to offer it beside the list. `list` comes from `useListParams`, `query` is a list query whose data has a `total`.
 */
export function EntityList({
  list,
  query,
  searchPlaceholder,
  emptyMessage = 'No records found.',
  skeleton,
  toolbar,
  board,
  children
}) {
  const top = useRef(null);
  const [layout, setLayout] = useListLayout();
  const isBoard = Boolean(board) && layout === 'board';
  const total = query.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / list.perPage));

  function goToPage(page) {
    list.setPage(page);
    top.current?.scrollIntoView({ block: 'start' });
  }

  const isLoaded = !query.isPending && !query.isError;
  const isPastEnd = isLoaded && total > 0 && list.page > pageCount;
  const hasRows = isLoaded && total > 0 && !isPastEnd;

  function renderRows() {
    if (query.isPending) return skeleton ?? <TableSkeleton />;
    if (query.isError) return <ListError query={query} />;
    if (isPastEnd) return <PastLastPage onBack={() => goToPage(pageCount)} />;
    if (!hasRows) return <ListEmpty list={list} message={emptyMessage} />;
    return (
      <div className={cn('transition-opacity', query.isPlaceholderData && 'opacity-60')}>
        {children}
      </div>
    );
  }

  const bar = (
    <ListToolbar
      list={list}
      searchPlaceholder={searchPlaceholder}
      layout={board ? <LayoutSwitch value={layout} onChange={setLayout} /> : null}
      alone={isBoard}
    >
      {toolbar}
    </ListToolbar>
  );

  if (isBoard) {
    return (
      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        <div className='contents'>{bar}</div>
        <FilterChips list={list} />
        {board}
      </div>
    );
  }
  // The headers rest one pixel under the search bar, so rounding never leaves a gap between them.
  return (
    <div ref={top} data-list-frame className='min-w-0 scroll-mt-17 [--table-top:6.9375rem]'>
      {bar}
      <ListBody isLast={!hasRows}>
        <FilterChips list={list} />
        {renderRows()}
      </ListBody>
      {hasRows ? (
        <ListPagination
          total={total}
          page={list.page}
          pageCount={pageCount}
          perPage={list.perPage}
          onPageChange={goToPage}
          onPerPageChange={list.setPerPage}
        />
      ) : null}
    </div>
  );
}

export function TableShell({ children, className }) {
  return (
    <div
      className={cn(
        'bg-card min-w-0 overflow-clip rounded-xl border shadow-sm',
        'in-data-list-frame:rounded-none in-data-list-frame:border-0 in-data-list-frame:shadow-none',
        className
      )}
    >
      <Table>{children}</Table>
    </div>
  );
}

export function TableSkeleton({ rows = 8 }) {
  return (
    <div className='overflow-hidden rounded-xl border in-data-list-frame:rounded-none in-data-list-frame:border-0'>
      <div className='bg-muted/40 h-10 border-b' />
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className='flex items-center gap-4 border-b px-4 py-2.5 last:border-0'>
          <div className='bg-muted h-3.5 w-24 animate-pulse rounded' />
          <div className='bg-muted/70 h-3.5 flex-1 animate-pulse rounded' />
          <div className='bg-muted/50 hidden h-3.5 w-20 animate-pulse rounded sm:block' />
        </div>
      ))}
    </div>
  );
}

export function StatusLabel({ active = true }) {
  return (
    <span className='text-muted-foreground inline-flex items-center gap-2 text-sm'>
      <span
        className={cn('size-1.5 rounded-full', active ? 'bg-success' : 'bg-muted-foreground/35')}
      />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

export { TableBody, TableCell, TableHead, TableHeader, TableRow };
