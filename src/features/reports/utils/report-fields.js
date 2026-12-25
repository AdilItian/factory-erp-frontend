import { choiceField, choicesFrom, dateField } from '@/lib/filter-fields';
import { formatEnumLabel } from '@/lib/entity';

function columnField({ key, header, kind }, rows) {
  const choices = choicesFrom(rows, key);
  return choiceField(
    key,
    header,
    kind === 'status'
      ? choices.map(({ value }) => ({ value, label: formatEnumLabel(value) }))
      : choices
  );
}

/** A report can be narrowed by its dates, its statuses and the names in its columns. */
export function reportFields(report, rows) {
  const named = report.columns.filter(
    ({ key, kind }) => kind === 'status' || (kind === 'text' && key !== 'code')
  );
  return [
    ...(report.hasDates ? [dateField('date', 'Dates')] : []),
    ...named.map((column) => columnField(column, rows))
  ];
}
