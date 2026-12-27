import { z } from 'zod';

export const MOST_LABELS = 500;

/** Label sizes in millimetres. */
export const LABEL_SIZES = [
  { value: '50x30', label: '50 x 30 mm', width: 50, height: 30 },
  { value: '70x40', label: '70 x 40 mm', width: 70, height: 40 },
  { value: '100x50', label: '100 x 50 mm', width: 100, height: 50 }
];

export const LABEL_PRICES = [
  { value: 'retailPrice', label: 'Outlet price' },
  { value: 'salesPrice', label: 'Wholesale price' },
  { value: 'none', label: 'No price' }
];

export const printLineSchema = z.object({
  itemId: z.string().min(1, 'Choose an item'),
  quantity: z
    .string()
    .trim()
    .refine(
      (value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= MOST_LABELS,
      `Enter a whole number from 1 to ${MOST_LABELS}`
    )
});

export const PRINT_LINE_DEFAULTS = { itemId: '', quantity: '' };

export const getPrintLineFields = (items, quantityLabel) => [
  { name: 'itemId', label: 'Item', type: 'select', placeholder: 'Choose an item', options: items },
  { name: 'quantity', label: quantityLabel, type: 'text', placeholder: '24' }
];
