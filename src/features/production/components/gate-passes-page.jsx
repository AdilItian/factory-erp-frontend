'use client';

import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import { EntityCellAction } from '@/components/erp/entity-cell-action';
import {
  EntityList,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
  TableSkeleton
} from '@/components/erp/entity-list';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import {
  codeNameLabel,
  formatEntityDate,
  formatEnumLabel,
  getEntityId,
  getEntityName
} from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { useLocationField } from '@/hooks/use-filter-fields';
import { choiceField, dateField } from '@/lib/filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import {
  GATE_PASS_REASON_OPTIONS,
  GATE_PASS_TYPE_OPTIONS
} from '../constants/gate-pass-form-config';
import { useGatePassesListQuery } from '../api/queries';
import { useDeleteGatePassMutation, useSetGatePassStatusMutation } from '../api/mutations';
import { nextGatePassStatus } from '../constants/gate-pass-form-config';
import { GatePassFormSheet, GatePassLinesSheet } from './gate-pass-form-sheets';
import { StatusBadge } from './status-badge';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const [linesOpen, setLinesOpen] = useState(false);
  const next = nextGatePassStatus(data.status);
  const { mutate: remove, isPending } = useDeleteGatePassMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete gate pass'));
    }
  });
  const { mutate: setStatus } = useSetGatePassStatusMutation({
    onSuccess: (_res, variables) => {
      toast.success(variables.status === 'ISSUED' ? 'Gate pass issued' : 'Gate pass closed');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update gate pass'));
    }
  });

  return (
    <>
      {editOpen ? (
        <GatePassFormSheet gatePass={data} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      {linesOpen ? (
        <GatePassLinesSheet gatePass={data} open={linesOpen} onOpenChange={setLinesOpen} />
      ) : null}
      <EntityCellAction
        extraItems={[
          {
            label: 'Lines',
            icon: Icons.package,
            onClick: () => setLinesOpen(true)
          },
          ...(next
            ? [
                {
                  label: next.label,
                  icon: Icons.check,
                  onClick: () => setStatus({ id: getEntityId(data), status: next.status })
                }
              ]
            : [])
        ]}
        onEdit={() => setEditOpen(true)}
        deletePending={isPending}
        onDelete={(close) =>
          remove(getEntityId(data), {
            onSuccess: () => {
              toast.success(`Deleted “${getEntityName(data, data.code)}”`);
              close();
            }
          })
        }
      />
    </>
  );
}

const PASS_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ISSUED', label: 'Issued' },
  { value: 'CLOSED', label: 'Closed' }
];

function GatePassesTable() {
  const fields = [
    choiceField('type', 'Direction', GATE_PASS_TYPE_OPTIONS),
    choiceField('status', 'Status', PASS_STATUS_OPTIONS),
    choiceField('reason', 'Reason', GATE_PASS_REASON_OPTIONS),
    useLocationField('Gate'),
    dateField('createdAt', 'Date')
  ];
  const list = useListParams({ fields });
  const query = useGatePassesListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search gate passes…'
      emptyMessage='No gate passes found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Pass</TableHead>
            <TableHead>Direction</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Vehicle</TableHead>
            <TableHead>Issued</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={getEntityId(row)}>
              <TableCell className='font-medium'>
                {row.code}
                <span className='text-muted-foreground ml-2 text-xs'>
                  {formatEnumLabel(row.reason)}
                </span>
              </TableCell>
              <TableCell>{formatEnumLabel(row.type)}</TableCell>
              <TableCell className='text-muted-foreground'>
                {row.location ? codeNameLabel(row.location) : '—'}
              </TableCell>
              <TableCell className='text-muted-foreground'>{row.vehicleNo || '—'}</TableCell>
              <TableCell className='text-muted-foreground'>
                {formatEntityDate(row.issuedAt)}
              </TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell>
                <CellAction data={row} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export default function GatePassesPage() {
  return (
    <PageContainer
      pageTitle='Gate passes'
      pageDescription='Inward and outward material movement at the factory gate.'
      pageHeaderAction={
        <FormSheetTrigger label='Add gate pass'>
          {({ open, onOpenChange }) => (
            <GatePassFormSheet open={open} onOpenChange={onOpenChange} />
          )}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <GatePassesTable />
      </Suspense>
    </PageContainer>
  );
}
