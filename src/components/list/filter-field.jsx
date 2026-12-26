'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { joinChoices, splitChoices } from '@/lib/choice-list';
import { datePresets, upcomingPresets } from '@/lib/date-presets';
import { fieldParams } from '@/lib/filter-fields';
import { cn } from '@/lib/utils';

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
    <div className={cn(field.options.length < SEARCH_FROM && 'pt-3')}>
      {field.options.length >= SEARCH_FROM ? (
        <div className='bg-card sticky top-0 z-10 -mx-1 px-1 pt-4 pb-2'>
          <Input
            type='search'
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
            placeholder='Find in this list…'
            aria-label={`Find ${field.label.toLowerCase()}`}
            className='h-10'
          />
        </div>
      ) : null}
      <div className='-mx-2 pb-3'>
        {options.map((option) => (
          <CheckRow
            key={option.value}
            label={option.label}
            checked={chosen.includes(option.value)}
            onToggle={() => toggle(option.value)}
          />
        ))}
        {options.length ? null : (
          <p className='text-muted-foreground px-2 py-2 text-sm'>
            {wanted ? 'Nothing matches that search.' : 'Nothing to choose here.'}
          </p>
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
    <div className='space-y-5 py-4'>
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
    <div className='py-4'>
      <RangeInputs
        {...props}
        labels={['At least', 'At most']}
        type='number'
        inputMode='decimal'
        step='any'
      />
    </div>
  );
}

const INPUTS = { choice: ChoiceInput, date: DateInput, number: NumberInput };

/** The choices of one filter. The drawer page around it gives the name. */
export function FilterField({ field, values, onChange }) {
  const FieldInput = INPUTS[field.type];
  return (
    <fieldset>
      <legend className='sr-only'>{field.label}</legend>
      <FieldInput field={field} values={values} onChange={onChange} />
    </fieldset>
  );
}
