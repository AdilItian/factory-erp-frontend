import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { RecordRow } from '@/components/erp/record-row';
import { cn } from '@/lib/utils';

const alignClass = (align) => (align === 'right' ? 'text-right tabular-nums' : undefined);

/**
 * A table described by columns: `{ key, header, align, className, render(row) }`.
 * Give `entity` to open a record by clicking anywhere on its row. Without `render`, the cell shows `row[key]`.
 */
export function RecordTable({
  columns,
  rows = [],
  entity,
  rowKey = (row) => row.id,
  emptyMessage = 'Nothing here yet.',
  footer,
  className
}) {
  if (!rows.length) {
    return <p className='text-muted-foreground px-5 pt-1 pb-5 text-sm'>{emptyMessage}</p>;
  }
  return (
    <Table className={className}>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.key} className={alignClass(column.align)}>
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <RecordRow key={rowKey(row, index)} entity={entity} id={row.id}>
            {columns.map((column) => (
              <TableCell
                key={column.key}
                className={cn(alignClass(column.align), column.className)}
              >
                {column.render ? column.render(row) : (row[column.key] ?? '—')}
              </TableCell>
            ))}
          </RecordRow>
        ))}
      </TableBody>
      {footer}
    </Table>
  );
}
