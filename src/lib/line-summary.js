import { formatNumber } from './format-values';

/** The lines of an order in a few words, such as "500 Gents polo, 200 Kids jogger". */
export function lineSummary(lines = [], format = (line) => formatNumber(line.quantity)) {
  if (!lines.length) return 'No lines yet';
  return lines.map((line) => `${format(line)} ${line.item?.name ?? line.itemId}`).join(', ');
}
