import { StatusLabel } from '@/components/erp/entity-list';
import { formatDay, formatMoney, formatNumber, formatPercent, plural } from '@/lib/format-values';
import { linkedName } from '../constants/lists/field-types';
import { SetupRowActions } from './setup-row-actions';

const NAMES_SHOWN = 6;

function LinkedNames({ rows = [] }) {
  if (!rows.length) return '—';
  const more = rows.length - NAMES_SHOWN;
  const names = rows
    .slice(0, NAMES_SHOWN)
    .map((row) => row.name)
    .join(', ');
  return more > 0 ? `${names} and ${plural(more, 'other')}` : names;
}

function cellOf(field, row) {
  const value = row[field.name];
  if (field.type === 'link') return row[linkedName(field.name)]?.name ?? field.empty ?? '—';
  if (field.type === 'links') return <LinkedNames rows={row[linkedName(field.name)]} />;
  if (field.type === 'choice') {
    return field.options.find((option) => option.value === value)?.label ?? '—';
  }
  if (field.type === 'date') return formatDay(value);
  if (field.type === 'percent') return formatPercent(value);
  if (field.type === 'number') return field.money ? formatMoney(value) : formatNumber(value);
  return value || '—';
}

function NameCell({ row, shade }) {
  if (!shade) return row.name;
  return (
    <span className='flex items-center gap-2.5'>
      <span
        className='size-5 shrink-0 rounded-md border'
        style={{ backgroundColor: row[shade.name] ?? 'transparent' }}
      />
      {row.name}
    </span>
  );
}

const isNumber = ({ type }) => type === 'number' || type === 'percent';

export function setupColumns(list) {
  const shade = list.fields.find((field) => field.type === 'colour');
  const shown = list.fields.filter((field) => field !== shade && field.inTable !== false);

  return [
    ...(list.hasName
      ? [
          {
            key: 'name',
            header: 'Name',
            className: 'font-medium',
            render: (row) => <NameCell row={row} shade={shade} />
          },
          { key: 'code', header: 'Code' }
        ]
      : []),
    ...shown.map((field) => ({
      key: field.name,
      header: field.label,
      align: isNumber(field) ? 'right' : undefined,
      className: field.type === 'links' ? 'max-w-md whitespace-normal' : undefined,
      render: (row) => cellOf(field, row)
    })),
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusLabel active={row.isActive !== false} />
    },
    {
      key: 'actions',
      header: '',
      className: 'w-12',
      render: (row) => <SetupRowActions list={list} row={row} />
    }
  ];
}
