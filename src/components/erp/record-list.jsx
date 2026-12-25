'use client';

import { Suspense } from 'react';
import { EntityList, TableShell, TableSkeleton } from '@/components/erp/entity-list';
import { RecordRow } from '@/components/erp/record-row';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useListParams } from '@/hooks/use-list-params';
import { cn } from '@/lib/utils';

function List({ useRows, entity, columns, fields, searchPlaceholder, emptyMessage, fixedFilters }) {
  const list = useListParams({ fields });
  const query = useRows({ ...list.filters, ...fixedFilters });
  const rows = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder={searchPlaceholder}
      emptyMessage={emptyMessage}
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key} className={cn(column.align === 'right' && 'text-right')}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <RecordRow key={row.id} entity={entity} id={row.id}>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  className={cn(
                    column.align === 'right' && 'text-right tabular-nums',
                    column.className
                  )}
                >
                  {column.render ? column.render(row) : (row[column.key] ?? '—')}
                </TableCell>
              ))}
            </RecordRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

/**
 * A searchable, filterable, paged list described by its columns.
 * Give `entity` to open a record by clicking anywhere on its row. `useRows(filters)` is the feature's list query hook, `fields` what it can be filtered by.
 */
export function RecordList(props) {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <List {...props} />
    </Suspense>
  );
}
