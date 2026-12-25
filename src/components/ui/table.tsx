'use client';

import * as React from 'react';

import { useStickyTableHead } from '@/hooks/use-sticky-table-head';
import { cn } from '@/lib/utils';

function Table({ className, ...props }: React.ComponentProps<'table'>) {
  const boxRef = useStickyTableHead();

  return (
    <div
      ref={boxRef}
      data-slot='table-container'
      className='group/table relative w-full overflow-x-auto data-fits:overflow-visible'
    >
      <table
        data-slot='table'
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return (
    <thead
      data-slot='table-header'
      className={cn(
        'group/head relative z-10 bg-[color-mix(in_oklab,var(--muted)_55%,var(--card))] group-data-fits/table:sticky group-data-fits/table:top-(--table-top,0px) [&_th]:shadow-[inset_0_-1px_0_var(--border)] [&_tr]:hover:bg-transparent',
        // With no search bar above it, a held header draws the top edge the card has scrolled away.
        'not-in-data-list-frame:data-[stuck=true]:[&_th]:shadow-[inset_0_-1px_0_var(--border),inset_0_1px_0_var(--border)]',
        className
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot='table-body'
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot='table-footer'
      className={cn(
        'bg-muted/40 border-border/60 border-t font-medium [&>tr]:last:border-b-0',
        className
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot='table-row'
      className={cn(
        'border-border/70 hover:bg-muted/50 data-[state=selected]:bg-muted/50 border-b transition-colors',
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot='table-head'
      className={cn(
        'edge-below group-data-[stuck=true]/head:text-foreground text-muted-foreground h-11 transition-colors duration-200 group-data-[stuck=true]/head:after:opacity-100 px-4 text-left first:pl-5 last:pr-5 align-middle text-xs font-semibold whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot='table-cell'
      className={cn(
        'h-12 px-4 py-2 align-middle first:pl-5 last:pr-5 whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        className
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot='table-caption'
      className={cn('text-muted-foreground mt-4 text-sm', className)}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
