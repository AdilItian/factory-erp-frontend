'use client';

import { Icons } from '@/components/icons';
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { useUnreadByPersonQuery } from '@/features/notifications/api/queries';
import { PEOPLE_BY_ROLE } from '../utils/demo-people';
import { useDemoRole } from '../utils/use-demo-role';
import { useSwitchPerson } from '../utils/use-switch-person';
import { PersonAvatar } from './person-avatar';

/** Everyone in the team by role, with how many messages wait for them. */
export function PersonMenu() {
  const { person: current } = useDemoRole();
  const switchTo = useSwitchPerson();
  const { data: unread = {} } = useUnreadByPersonQuery();

  return PEOPLE_BY_ROLE.map(({ role, people }) => (
    <DropdownMenuGroup key={role.id}>
      <DropdownMenuLabel className='text-muted-foreground pt-2 pb-1 text-xs'>
        {role.label}
      </DropdownMenuLabel>
      {people.map((person) => (
        <DropdownMenuItem
          key={person.id}
          className='gap-3 py-1.5'
          aria-current={person.id === current.id ? 'true' : undefined}
          onClick={() => switchTo(person.id)}
        >
          <PersonAvatar name={person.name} className='size-8' />
          <span className='min-w-0 flex-1'>
            <span className='block truncate font-medium'>{person.name}</span>
            <span className='text-muted-foreground block truncate text-xs'>{person.job}</span>
          </span>
          {unread[person.id] ? (
            <span
              className='bg-destructive text-destructive-foreground flex h-5 min-w-5 items-center justify-center rounded-sm px-1.5 text-xs font-semibold tabular-nums'
              aria-label={`${unread[person.id]} new messages`}
            >
              {unread[person.id]}
            </span>
          ) : null}
          {person.id === current.id ? <Icons.check className='text-primary size-4' /> : null}
        </DropdownMenuItem>
      ))}
    </DropdownMenuGroup>
  ));
}
