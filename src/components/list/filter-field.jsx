'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { joinChoices, splitChoices } from '@/lib/choice-list';
import { datePresets, upcomingPresets } from '@/lib/date-presets';
import { fieldParams } from '@/lib/filter-fields';

const SEARCH_FROM = 9;

function CheckRow({ label, checked, onToggle }) {
  return (
    <Label className='hover:bg-muted/60 flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm font-normal'>
      <Checkbox checked={checked} onCheckedChange={onToggle} />
      <span className='min-w-0'>{label}</span>
    </Label>
  );
}

function ChoiceInput({ field, values, onChange }) {
  const [search, setSearch] = useState('');
  const chosen = splitChoices(values[field.key]);
  const wanted = search.trim().toLowerCase();
  const options = field.options.filter((option) => option.label.toLowerCase().includes(wanted));
  const toggle = (value) =>
    onChange({
      [field.key]: joinChoices(
        chosen.includes(value) ? chosen.filter((other) => other !== value) : [...chosen, value]
      )
    });

  return (
    <div className='space-y-2'>
      {field.options.length >= SEARCH_FROM ? (
        <Input
          type='search'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Find in this list…'
          aria-label={`Find ${field.label.toLowerCase()}`}
        />
      ) : null}
      <div className='-mx-2 max-h-64 overflow-y-auto'>
        {options.map((option) => (
          <CheckRow
            key={option.value}
            label={option.label}
            checked={chosen.includes(option.value)}
            onToggle={() => toggle(option.value)}
          />
        ))}
        {options.length ? null : (
          <p className='text-muted-foreground px-2 py-2 text-sm'>Nothing to choose here.</p>
        )}
      </div>
    </div>
  );
}

function RangeInputs({ field, values, onChange, labels, ...inputProps }) {
  const id = useId();
  const keys = fieldParams(field);

  return (
    <div className='grid grid-cols-2 gap-3'>
      {keys.map((key, index) => (
        <div key={key} className='space-y-1.5'>
          <Label htmlFor={`${id}-${key}`} className='text-muted-foreground font-normal'>
            {labels[index]}
          </Label>
          <Input
            id={`${id}-${key}`}
            value={values[key] ?? ''}
            onChange={(event) => onChange({ [key]: event.target.value })}
            {...inputProps}
          />
        </div>
      ))}
    </div>
  );
}

function DateInput({ field, values, onChange }) {
  const [fromKey, toKey] = fieldParams(field);
  const presets = field.upcoming ? upcomingPresets() : datePresets();
  const isChosen = (preset) =>
    preset.from === (values[fromKey] ?? '') && preset.to === (values[toKey] ?? '');

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap gap-2'>
        {presets.map((preset) => (
          <Button
            key={preset.value}
            type='button'
            size='sm'
            variant={isChosen(preset) ? 'default' : 'outline'}
            aria-pressed={isChosen(preset)}
            onClick={() => onChange({ [fromKey]: preset.from, [toKey]: preset.to })}
          >
            {preset.label}
          </Button>
        ))}
      </div>
      <RangeInputs
        field={field}
        values={values}
        onChange={onChange}
        labels={['From', 'To']}
        type='date'
      />
    </div>
  );
}

function NumberInput(props) {
  return (
    <RangeInputs
      {...props}
      labels={['At least', 'At most']}
      type='number'
      inputMode='decimal'
      step='any'
    />
  );
}

const INPUTS = { choice: ChoiceInput, date: DateInput, number: NumberInput };

export function FilterField({ field, values, onChange, onClear }) {
  if (field.type === 'yes') {
    return (
      <div className='-mx-2 py-3'>
        <CheckRow
          label={field.label}
          checked={values[field.key] === 'true'}
          onToggle={(checked) => onChange({ [field.key]: checked ? 'true' : null })}
        />
      </div>
    );
  }

  const FieldInput = INPUTS[field.type];
  return (
    <fieldset className='py-4'>
      <legend className='sr-only'>{field.label}</legend>
      <div className='mb-2 flex h-8 items-center justify-between'>
        <span className='font-medium' aria-hidden>
          {field.label}
        </span>
        {onClear ? (
          <Button type='button' variant='ghost' size='sm' onClick={onClear}>
            Clear
            <span className='sr-only'>{field.label}</span>
          </Button>
        ) : null}
      </div>
      <FieldInput field={field} values={values} onChange={onChange} />
    </fieldset>
  );
}
