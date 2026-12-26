const STARTS_FORMULA = /^[=+\-@\t\r]/;

function toCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);
  // A leading quote stops a spreadsheet from running text as a formula.
  const text = STARTS_FORMULA.test(value) ? `'${value}` : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** `columns`: `{ key, header }`. Numbers stay plain so they can be added up in a spreadsheet. */
export function toCsv(columns, rows) {
  const lines = [
    columns.map((column) => column.header),
    ...rows.map((row) => columns.map(({ key }) => row[key]))
  ];
  return lines.map((line) => line.map(toCell).join(',')).join('\r\n');
}

export function downloadCsv(filename, columns, rows) {
  const blob = new Blob(['\uFEFF', toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}
