'use client';

import { EntityList } from '@/components/erp/entity-list';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { mapRolesToOptions, useRolesQuery } from '@/features/roles/api/queries';
import { useListParams } from '@/hooks/use-list-params';
import { activeField, choiceField } from '@/lib/filter-fields';
import { useUsersListQuery } from '../../../api/management-queries';
import {
  getUserDisplayName,
  getUserEmail,
  getUserId,
  getUserRoles,
  isUserActive
} from '../../../utils/normalize-user';
import { CellAction } from './cell-action';

function initials(name, email) {
  const source = String(name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function UsersManagementTable() {
  const { data: roles = [] } = useRolesQuery();
  const list = useListParams({
    fields: [choiceField('roleId', 'Role', mapRolesToOptions(roles)), activeField]
  });
  const query = useUsersListQuery(list.filters);
  const rows = query.data?.users ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Name or email…'
      emptyMessage='No users yet.'
      skeleton={<UsersManagementTableSkeleton />}
    >
      <div className='grid grid-cols-1 p-3 gap-2 sm:grid-cols-2 xl:grid-cols-3'>
        {rows.map((user) => {
          const name = getUserDisplayName(user);
          const email = getUserEmail(user);
          const roles = getUserRoles(user);
          const active = isUserActive(user);

          return (
            <div
              key={getUserId(user)}
              className='border-border/70 bg-card hover:border-border flex items-center gap-2.5 rounded-xl border p-3 shadow-xs transition-colors'
            >
              <Avatar className='size-9 shrink-0 rounded-lg'>
                <AvatarFallback className='rounded-lg text-xs font-semibold'>
                  {initials(name, email)}
                </AvatarFallback>
              </Avatar>
              <div className='min-w-0 flex-1'>
                <div className='flex min-w-0 items-center gap-1.5'>
                  <p className='text-foreground truncate text-sm font-medium'>{name}</p>
                  <span
                    className={
                      active
                        ? 'bg-primary size-1.5 shrink-0 rounded-full'
                        : 'bg-muted-foreground/40 size-1.5 shrink-0 rounded-full'
                    }
                  />
                </div>
                <p className='text-muted-foreground truncate text-xs'>{email || '—'}</p>
                {roles.length ? (
                  <p className='text-muted-foreground mt-0.5 truncate text-xs capitalize'>
                    {roles.slice(0, 2).join(', ')}
                    {roles.length > 2 ? '…' : ''}
                  </p>
                ) : null}
              </div>
              <CellAction data={user} />
            </div>
          );
        })}
      </div>
    </EntityList>
  );
}

export function UsersManagementTableSkeleton() {
  return (
    <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3'>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className='bg-muted/40 h-[4.5rem] animate-pulse rounded-xl' />
      ))}
    </div>
  );
}
