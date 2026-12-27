import { z } from 'zod';
import { formatNumber } from '@/lib/format-values';

const NONE = '__none__';
const isNumber = ({ type }) => type === 'number' || type === 'percent';
const DEFAULT_SHADE = '#808080';

function numberSchema(field) {
  const { label, required, whole, above, type } = field;
  const given = (check) => (value) => value === '' || check(Number(value));
  let schema = z
    .string()
    .trim()
    .refine((value) => !required || value !== '', `${label} is needed`)
    .refine(
      given((value) => Number.isFinite(value) && value >= 0),
      'Enter a number'
    );
  if (whole) schema = schema.refine(given(Number.isInteger), 'Enter a whole number');
  if (above != null) {
    schema = schema.refine(
      given((value) => value > above),
      `Enter more than ${formatNumber(above)}`
    );
  }
  if (type === 'percent') {
    schema = schema.refine(
      given((value) => value <= 100),
      'Enter up to 100'
    );
  }
  return schema;
}

function fieldSchema(field) {
  const { type, label, required } = field;
  if (isNumber(field)) return numberSchema(field);
  if (type === 'links') {
    return required ? z.array(z.string()).min(1, 'Choose at least one') : z.array(z.string());
  }
  if (!required) return z.string();
  return z.string().refine((value) => value && value !== NONE, `${label} is needed`);
}

export function setupSchema(list) {
  const shape = Object.fromEntries(list.fields.map((field) => [field.name, fieldSchema(field)]));
  const schema = z.object({
    ...(list.hasName
      ? {
          name: z.string().trim().min(1, 'Name is needed').max(80),
          code: z.string().trim().max(32, 'Use up to 32 characters')
        }
      : {}),
    ...shape,
    isActive: z.boolean()
  });
  const later = list.fields.find((field) => field.notBefore);
  if (!later) return schema;
  return schema.refine((row) => !row[later.name] || row[later.name] >= row[later.notBefore], {
    path: [later.name],
    message: 'This is before the start'
  });
}

function startValue(field) {
  if (field.type === 'links') return [];
  if (field.type === 'link') return field.required ? '' : NONE;
  return field.type === 'colour' ? DEFAULT_SHADE : '';
}

export function setupValues(list, row) {
  const valueOf = (field) => {
    const value = row?.[field.name];
    if (value == null || value === '') return startValue(field);
    return isNumber(field) ? String(value) : value;
  };
  return {
    ...(list.hasName ? { name: row?.name ?? '', code: row?.code ?? '' } : {}),
    ...Object.fromEntries(list.fields.map((field) => [field.name, valueOf(field)])),
    isActive: row?.isActive !== false
  };
}

/** What is sent. A field left empty goes as null, so clearing it on an old row works. */
export const setupPayload = (values) =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      value === '' || value === NONE ? null : value
    ])
  );

/** Drop-down choices of a table. The place it belongs to is added, such as "Gulberg, Lahore". */
export const toChoices = (rows = []) =>
  rows.map(({ id, name, hint }) => ({ value: id, label: hint ? `${name}, ${hint}` : name }));

function formField(field, options) {
  const { type, name, placeholder, required } = field;
  const label = type === 'percent' ? `${field.label}, %` : field.label;
  const base = { name, label: required ? label : `${label} (optional)`, placeholder };

  if (type === 'link') {
    const choices = toChoices(options[field.to]);
    return {
      ...base,
      type: 'select',
      placeholder: required ? 'Choose one' : (field.empty ?? 'None'),
      options: required ? choices : [{ value: NONE, label: field.empty ?? 'None' }, ...choices]
    };
  }
  if (type === 'choice') {
    return { ...base, type: 'select', placeholder: 'Choose one', options: field.options };
  }
  if (type === 'date') return { ...base, type: 'date', placeholder: 'Pick a date' };
  if (type === 'colour') return { ...base, label, type: 'color', className: 'h-10 w-20 p-1' };
  return { ...base, type: 'text' };
}

export function setupSections(list, options = {}) {
  const fields = list.fields
    .filter((field) => field.type !== 'links')
    .map((field) => formField(field, options));

  return [
    {
      id: 'details',
      title: 'Details',
      description: list.description,
      icon: 'tags',
      columns: 2,
      fields: [
        ...(list.hasName
          ? [
              { name: 'name', label: 'Name', type: 'text', placeholder: list.example },
              { name: 'code', label: 'Code (optional)', type: 'text', placeholder: 'Made for you' }
            ]
          : []),
        ...fields,
        {
          name: 'isActive',
          type: 'checkbox',
          checkboxLabel: 'Active. Untick it to stop offering it in new records.'
        }
      ]
    }
  ];
}
