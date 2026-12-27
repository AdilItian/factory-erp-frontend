/**
 * The kinds of field a setup list can have. `name` is what is stored; for a link the stored
 * name ends in Id (or Ids) and the row also carries the linked record without that ending.
 */
export const text = (name, label, extra) => ({ type: 'text', name, label, ...extra });
export const number = (name, label, extra) => ({ type: 'number', name, label, ...extra });
export const percent = (name, label, extra) => ({ type: 'percent', name, label, ...extra });
export const date = (name, label, extra) => ({ type: 'date', name, label, ...extra });
export const colour = (name, label, extra) => ({ type: 'colour', name, label, ...extra });
export const choice = (name, label, options, extra) => ({
  type: 'choice',
  name,
  label,
  options,
  ...extra
});
/** One record of another list, or of a table such as stores or departments. */
export const link = (name, label, to, extra) => ({ type: 'link', name, label, to, ...extra });
/** Several records of another list. */
export const links = (name, label, to, extra) => ({ type: 'links', name, label, to, ...extra });

export const required = { required: true };

/** The property that holds the linked record: brandId → brand, sizeIds → sizes. */
export const linkedName = (name) => name.replace(/Ids$/, 's').replace(/Id$/, '');
