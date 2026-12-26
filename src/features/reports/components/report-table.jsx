import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { StatusBadge } from '@/components/erp/status-badge';
import { TableCell, TableFooter, TableRow } from '@/components/ui/table';
import { sumBy } from '@/lib/collections';
import { cn } from '@/lib/utils';
import { formatCell, isNumeric } from '../utils/format-cell';

function Cell({ column, row }) {
  const value = row[column.key];
  if (column.kind === 'status') return <StatusBadge status={value} />;
  const shown = formatCell(column.kind, value, row);
  if (!column.entity) return shown;
  return (
    <RecordLink entity={column.entity} id={row.id}>
      {shown}
    </RecordLink>
  );
}

function Totals({ columns, rows, label }) {
  return (
    <TableFooter>
      <TableRow>
        {columns.map((column, index) => (
          <TableCell
            key={column.key}
            className={cn(isNumeric(column.kind) && 'text-right tabular-nums')}
          >
            {index === 0 ? label : null}
            {column.total ? formatCell(column.kind, sumBy(rows, column.key)) : null}
          </TableCell>
        ))}
      </TableRow>
    </TableFooter>
  );
}

/** Totals count every row of the report (`totalOf`), not only the page on screen. */
export function ReportTable({ columns, rows = [], totalOf }) {
  const hasTotals = totalOf.length > 1 && columns.some((column) => column.total);

  return (
    <RecordTable
      columns={columns.map((column) => ({
        ...column,
        align: isNumeric(column.kind) ? 'right' : undefined,
        render: (row) => <Cell column={column} row={row} />
      }))}
      rows={rows}
      emptyMessage='Nothing to report for these dates.'
      footer={
        hasTotals ? (
          <Totals
            columns={columns}
            rows={totalOf}
            label={rows.length < totalOf.length ? 'Total, all pages' : 'Total'}
          />
        ) : null
      }
    />
  );
}
