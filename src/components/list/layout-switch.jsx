'use client';

import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';

const LAYOUTS = [
  { value: 'list', label: 'List', icon: 'list' },
  { value: 'board', label: 'Board', icon: 'kanban' }
];
const parser = parseAsStringLiteral(LAYOUTS.map(({ value }) => value)).withDefault('list');

/** Whether a page shows its records as a list or a board, kept in the URL. */
export const useListLayout = () => useQueryState('layout', parser);

export function LayoutSwitch({ value, onChange }) {
  return (
    <div role='group' aria-label='Show as' className='bg-muted ml-auto flex rounded-lg p-1'>
      {LAYOUTS.map((option) => {
        const Icon = Icons[option.icon];
        const isActive = option.value === value;
        return (
          <Button
            key={option.value}
            type='button'
            variant='ghost'
            size='sm'
            aria-pressed={isActive}
            aria-label={option.label}
            className='text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:font-semibold aria-pressed:shadow-sm'
            onClick={() => void onChange(option.value)}
          >
            <Icon className='size-4' />
            <span className='hidden sm:inline'>{option.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
