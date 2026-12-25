'use client';

import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import { EntityCellAction } from '@/components/erp/entity-cell-action';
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
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { RecordLink } from '@/components/erp/record-link';
import PageContainer from '@/components/layout/page-container';
import { codeNameLabel, getEntityId, getEntityName, isEntityActive } from '@/lib/entity';
import { getApiErrorMessage } from '@/lib/get-api-error-message';
import { activeField, choiceField, choicesFrom } from '@/lib/filter-fields';
import { useListParams } from '@/hooks/use-list-params';
import { useSuppliersListQuery, useSuppliersOptionsQuery } from '../api/queries';
import { useDeleteSupplierMutation } from '../api/mutations';
import { SupplierFormSheet } from './supplier-form-sheet';
import { RecordRow } from '@/components/erp/record-row';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: remove, isPending } = useDeleteSupplierMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete supplier'));
    }
  });

  return (
    <>
      {editOpen ? (
        <SupplierFormSheet supplier={data} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      <EntityCellAction
        onEdit={() => setEditOpen(true)}
        deletePending={isPending}
        onDelete={(close) =>
          remove(getEntityId(data), {
            onSuccess: () => {
              toast.success(`Deleted “${getEntityName(data)}”`);
              close();
            }
          })
        }
      />
    </>
  );
}

function SuppliersTable() {
  const { data: known = [] } = useSuppliersOptionsQuery();
  const fields = [
    activeField,
    choiceField('city', 'City', choicesFrom(known, 'city')),
    choiceField('paymentTerms', 'Payment terms', choicesFrom(known, 'paymentTerms'))
  ];
  const list = useListParams({ fields });
  const query = useSuppliersListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search suppliers…'
      emptyMessage='No suppliers found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Supplier</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Terms</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <RecordRow key={getEntityId(row)} entity='suppliers' id={row.id}>
              <TableCell>
                <RecordLink entity='suppliers' id={row.id}>
                  {codeNameLabel(row)}
                </RecordLink>
                {row.email ? <p className='text-muted-foreground text-xs'>{row.email}</p> : null}
              </TableCell>
              <TableCell>
                <p className='text-sm'>{row.contactName || '—'}</p>
                <p className='text-muted-foreground text-xs'>{row.phone || ''}</p>
              </TableCell>
              <TableCell>{row.city || '—'}</TableCell>
              <TableCell>{row.paymentTerms || '—'}</TableCell>
              <TableCell>
                <StatusLabel active={isEntityActive(row)} />
              </TableCell>
              <TableCell>
                <CellAction data={row} />
              </TableCell>
            </RecordRow>
          ))}
        </TableBody>
      </TableShell>
    </EntityList>
  );
}

export default function SuppliersPage() {
  return (
    <PageContainer
      pageTitle='Suppliers'
      pageDescription='Vendors you buy fabric, trims, and packaging from.'
      pageHeaderAction={
        <FormSheetTrigger label='Add supplier'>
          {({ open, onOpenChange }) => (
            <SupplierFormSheet open={open} onOpenChange={onOpenChange} />
          )}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <SuppliersTable />
      </Suspense>
    </PageContainer>
  );
}
