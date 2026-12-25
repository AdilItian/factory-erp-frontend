import { useStoreField, useSupplierField } from '@/hooks/use-filter-fields';
import { choiceField, dateField } from '@/lib/filter-fields';
import { RETURN_REASON_OPTIONS, WAREHOUSE_DOC_TYPES } from '../constants/doc-types';

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'POSTED', label: 'Posted' },
  { value: 'CLOSED', label: 'Closed' }
];

/** Filters for one kind of stock document: only what its table shows. */
export function useDocFields(type) {
  const { columns } = WAREHOUSE_DOC_TYPES[type];
  const fields = {
    status: choiceField('status', 'Status', STATUS_OPTIONS),
    store: useStoreField(),
    fromStore: useStoreField('fromStoreId', 'From store'),
    toStore: useStoreField('toStoreId', 'To store'),
    supplier: useSupplierField(),
    reason: choiceField('reason', 'Reason', RETURN_REASON_OPTIONS),
    date: dateField('docDate', 'Date')
  };
  return ['status', ...columns.filter((column) => column !== 'status')]
    .map((column) => fields[column])
    .filter(Boolean);
}
