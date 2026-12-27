import { linkedName } from '../constants/lists/field-types';

/** The other tables a list needs for its drop-downs and filters. */
export const linkedTables = (list) => [
  ...new Set(list.fields.filter((field) => field.to).map((field) => field.to))
];

/** What a row is called. A row without a name goes by the records it joins. */
export const rowTitle = (list, row) =>
  list.hasName
    ? row.name
    : list.fields
        .map((field) => row[linkedName(field.name)]?.name)
        .filter(Boolean)
        .join(', ');
