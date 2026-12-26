import { joinChoices, splitChoices } from '@/lib/choice-list';
import { formatDay, formatMoney } from '@/lib/format-values';

/**
 * What a list can be filtered by. Each field becomes a page of the filter drawer.
 * The key is the request parameter; ranges add From and To, or Min and Max.
 */
export const choiceField = (key, label, options) => ({ type: 'choice', key, label, options });
export const dateField = (key, label) => ({ type: 'date', key, label });
export const dueDateField = (key, label) => ({ type: 'date', key, label, upcoming: true });
export const numberField = (key, label) => ({ type: 'number', key, label, format: String });
export const moneyField = (key, label) => ({
  type: 'number',
  key,
  label: `${label} (PKR)`,
  chipLabel: label,
  format: formatMoney
});
export const yesField = (key, label) => ({ type: 'yes', key, label });

export const activeField = choiceField('isActive', 'Status', [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' }
]);

export function fieldParams({ type, key }) {
  if (type === 'date') return [`${key}From`, `${key}To`];
  if (type === 'number') return [`${key}Min`, `${key}Max`];
  return [key];
}

function rangeText(from, to, format) {
  if (from && to) return from === to ? format(from) : `${format(from)} to ${format(to)}`;
  return from ? `from ${format(from)}` : `up to ${format(to)}`;
}

function fieldChips(field, values) {
  const keys = fieldParams(field);
  const [first, last] = keys.map((key) => values[key]);
  if (!first && !last) return [];
  const cleared = Object.fromEntries(keys.map((key) => [key, null]));
  const name = field.chipLabel ?? field.label;

  if (field.type === 'yes') return [{ id: field.key, text: name, value: 'Yes', patch: cleared }];
  if (field.type === 'choice') {
    const choices = splitChoices(first);
    return choices.map((choice) => {
      const value = field.options.find((option) => option.value === choice)?.label ?? choice;
      return {
        id: `${field.key}:${choice}`,
        text: `${name}: ${value}`,
        value,
        patch: { [field.key]: joinChoices(choices.filter((other) => other !== choice)) }
      };
    });
  }
  const format = field.type === 'date' ? formatDay : (value) => field.format(Number(value));
  const value = rangeText(first, last, format);
  return [{ id: field.key, text: `${name}: ${value}`, value, patch: cleared }];
}

/** Every different value of `key`, for fields whose choices come from the rows themselves. */
export const choicesFrom = (rows, key) =>
  [
    ...new Set(
      rows
        .map((row) => row[key])
        .filter(Boolean)
        .map(String)
    )
  ]
    .toSorted((a, b) => a.localeCompare(b))
    .map((value) => ({ value, label: value }));

/** One removable label for each filter that is on. `patch` is the change that removes it. */
export const activeChips = (fields, values) => fields.flatMap((field) => fieldChips(field, values));

/** What is chosen in one field, in words, such as "Packaging, Trading". Empty when nothing is. */
export const chosenText = (field, values) =>
  fieldChips(field, values)
    .map((chip) => chip.value)
    .join(', ');
