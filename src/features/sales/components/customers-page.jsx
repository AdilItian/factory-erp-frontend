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
import { useCustomersListQuery, useCustomersOptionsQuery } from '../api/queries';
import { useDeleteCustomerMutation } from '../api/mutations';
import { CustomerFormSheet } from './customer-form-sheet';
import { RecordRow } from '@/components/erp/record-row';

function CellAction({ data }) {
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: remove, isPending } = useDeleteCustomerMutation({
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete customer'));
    }
  });

  return (
    <>
      {editOpen ? (
        <CustomerFormSheet customer={data} open={editOpen} onOpenChange={setEditOpen} />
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

function CustomersTable() {
  const { data: known = [] } = useCustomersOptionsQuery();
  const fields = [
    activeField,
    choiceField('city', 'City', choicesFrom(known, 'city')),
    choiceField('paymentTerms', 'Payment terms', choicesFrom(known, 'paymentTerms'))
  ];
  const list = useListParams({ fields });
  const query = useCustomersListQuery(list.filters);
  const items = query.data?.items ?? [];

  return (
    <EntityList
      list={list}
      query={query}
      searchPlaceholder='Search customers…'
      emptyMessage='No customers found.'
    >
      <TableShell>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Terms</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className='w-12' />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <RecordRow key={getEntityId(row)} entity='customers' id={row.id}>
              <TableCell>
                <RecordLink entity='customers' id={row.id}>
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

export default function CustomersPage() {
  return (
    <PageContainer
      pageTitle='Customers'
      pageDescription='Outlets, wholesalers, and export buyers you sell finished goods to.'
      pageHeaderAction={
        <FormSheetTrigger label='Add customer'>
          {({ open, onOpenChange }) => (
            <CustomerFormSheet open={open} onOpenChange={onOpenChange} />
          )}
        </FormSheetTrigger>
      }
    >
      <Suspense fallback={<TableSkeleton />}>
        <CustomersTable />
      </Suspense>
    </PageContainer>
  );
}
