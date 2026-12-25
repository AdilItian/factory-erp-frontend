/** Adds up one field across rows. */
export const sumBy = (rows, key) => rows.reduce((total, row) => total + Number(row[key] ?? 0), 0);
