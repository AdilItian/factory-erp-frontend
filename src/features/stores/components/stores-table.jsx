'use client';

import { Badge } from '@/components/ui/badge';
import {
  EntityList,
  StatusLabel,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
  TableSkeleton
} from '@/components/erp/entity-list';
import {
  codeNameLabel,
  formatEnumLabel,
  getEntityId,
  getEntityType,
  isEntityActive
} from '@/lib/entity';
import { useLocationField } from '@/hooks/use-filter-fields';
import { activeField, choiceField } from '@/lib/filter-fields';
import { STORE_TYPE_OPTIONS } from '../constants/store-form-config';
import { useListParams } from '@/hooks/use-list-params';
import { useStoresListQuery } from '../api/queries';
import { StoreCellAction } from './store-actions';

function locationLabel(store) {
  return store.location?.name || store.locationName || store.location?.code || '—';
}

export function StoresTable() {
  const fields = [
    choiceField('type', 'Store type', STORE_TYPE_OPTIONS),
    useLocationField(),
    activeField
  ];
  const list = useListParams({ fields });

  const query = useStoresListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search stores…'
      emptyMessage='No stores found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Code / name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((store) => {
            const active = isEntityActive(store);
            return (
              <TableRow key={getEntityId(store)}>
                <TableCell className='font-medium'>
                  {codeNameLabel(store)}
                  {store.isDefault ? (
                    <Badge variant='secondary' className='ml-2'>
                      Default
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell className='text-muted-foreground'>{locationLabel(store)}</TableCell>
                <TableCell>{formatEnumLabel(getEntityType(store))}</TableCell>
                <TableCell>
                  <StatusLabel active={active} />
                </TableCell>
                <TableCell>
                  <StoreCellAction data={store} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export function StoresTableSkeleton() {
  return <TableSkeleton />;
}
