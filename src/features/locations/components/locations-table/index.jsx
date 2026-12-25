'use client';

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
import { activeField, choiceField } from '@/lib/filter-fields';
import { LOCATION_TYPE_OPTIONS } from '../../constants/location-form-config';
import { useListParams } from '@/hooks/use-list-params';
import { useLocationsListQuery } from '../../api/queries';
import { CellAction } from './cell-action';

const FIELDS = [choiceField('type', 'Location type', LOCATION_TYPE_OPTIONS), activeField];

export function LocationsTable() {
  const list = useListParams({ fields: FIELDS });

  const query = useLocationsListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search locations…'
      emptyMessage='No locations found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Code / name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((location) => (
            <TableRow key={getEntityId(location)}>
              <TableCell className='font-medium'>{codeNameLabel(location)}</TableCell>
              <TableCell>{formatEnumLabel(getEntityType(location))}</TableCell>
              <TableCell className='text-muted-foreground'>
                {location.city || location.addressLine || '—'}
              </TableCell>
              <TableCell>
                <StatusLabel active={isEntityActive(location)} />
              </TableCell>
              <TableCell>
                <CellAction data={location} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export function LocationsTableSkeleton() {
  return <TableSkeleton />;
}
