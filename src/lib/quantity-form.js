import { z } from 'zod';
import { formatNumber } from '@/lib/format-values';

const fieldName = (id) => `quantity_${id}`;

/**
 * A form with one quantity per line, used to deliver or receive part of an order.
 * `lines`: `{ id, label, max, suggested }`.
 */
export function buildQuantityForm(lines) {
  const inRange = (max) => (value) => value === '' || (Number(value) >= 0 && Number(value) <= max);

  return {
    shape: Object.fromEntries(
      lines.map(({ id, max }) => [
        fieldName(id),
        z.string().refine(inRange(max), `Enter a number up to ${formatNumber(max)}`)
      ])
    ),
    defaults: Object.fromEntries(
      lines.map(({ id, suggested }) => [fieldName(id), suggested > 0 ? String(suggested) : ''])
    ),
    fields: lines.map(({ id, label, max }) => ({
      name: fieldName(id),
      label: `${label} (up to ${formatNumber(max)})`,
      type: 'text',
      placeholder: '0'
    })),
    toLines: (values) =>
      lines
        .map(({ id }) => ({ lineId: id, quantity: Number(values[fieldName(id)] || 0) }))
        .filter((line) => line.quantity > 0)
  };
}
