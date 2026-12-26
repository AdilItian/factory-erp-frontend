'use client';

import { EntityList } from '@/components/erp/entity-list';
import { useListParams } from '@/hooks/use-list-params';
import { useLocalList } from '@/hooks/use-local-list';
import { activeField } from '@/lib/filter-fields';
import { useRolesQuery } from '../../api/queries';
import { getRoleDescription, getRoleId, getRoleName } from '../../utils/normalize-role';
import { CellAction } from './cell-action';

const FIELDS = [activeField];

export function RolesTable() {
  const list = useListParams({ fields: FIELDS });
  const query = useLocalList(useRolesQuery(), list);
  const rows = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search roles…'
      emptyMessage='No roles yet.'
      skeleton={<RolesTableSkeleton />}
    >
      <div className='grid grid-cols-2 p-3 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
        {rows.map((role) => {
          const name = getRoleName(role);
          const isSystem = Boolean(role.isSystem ?? role.system);
          const description = getRoleDescription(role);

          return (
            <div
              key={getRoleId(role)}
              className='border-border/70 bg-muted/20 hover:bg-muted/35 flex min-h-[4.75rem] flex-col justify-between rounded-lg border border-dashed p-2.5 transition-colors'
            >
              <div className='flex items-start justify-between gap-1'>
                <div className='min-w-0'>
                  <p className='text-foreground truncate text-xs font-semibold tracking-tight'>
                    {name}
                  </p>
                  <p className='text-muted-foreground mt-1 line-clamp-2 text-xs leading-snug'>
                    {description || (isSystem ? 'System role' : 'Custom role')}
                  </p>
                </div>
                <CellAction data={role} />
              </div>
              <p className='text-muted-foreground mt-2 text-xs'>{isSystem ? 'System' : 'Custom'}</p>
            </div>
          );
        })}
      </div>
    </EntityList>
  );
}

export function RolesTableSkeleton() {
  return (
    <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className='bg-muted/40 h-20 animate-pulse rounded-lg' />
      ))}
    </div>
  );
}
