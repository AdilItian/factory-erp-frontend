export const WAREHOUSE_DOC_TYPES = {
  MRN: {
    key: 'MRN',
    title: 'Goods received',
    singular: 'Goods received note',
    short: 'Note',
    description:
      'Goods that arrived at a store. Receiving against a purchase order fills this in for you.',
    addLabel: 'Receive goods',
    searchPlaceholder: 'Search receipt notes…',
    emptyMessage: 'Nothing received yet.',
    icon: 'mrn',
    route: '/dashboard/inventory/mrn',
    columns: ['code', 'store', 'supplier', 'reference', 'date', 'status']
  },
  MIN: {
    key: 'MIN',
    title: 'Goods issued',
    singular: 'Goods issued note',
    short: 'Note',
    description: 'Issue materials from a store to production, a department, or a job.',
    addLabel: 'Issue goods',
    searchPlaceholder: 'Search issue notes…',
    emptyMessage: 'Nothing issued yet.',
    icon: 'min',
    route: '/dashboard/inventory/min',
    columns: ['code', 'store', 'issuedTo', 'reference', 'date', 'status']
  },
  MTN: {
    key: 'MTN',
    title: 'Transfers',
    singular: 'Transfer',
    short: 'Transfer',
    description: 'Stock moved from one store to another, such as from the factory to an outlet.',
    addLabel: 'Add transfer',
    searchPlaceholder: 'Search transfers…',
    emptyMessage: 'No transfers yet.',
    icon: 'transfer',
    route: '/dashboard/inventory/transfers',
    columns: ['code', 'fromStore', 'toStore', 'reference', 'date', 'status']
  },
  MRR: {
    key: 'MRR',
    title: 'Supplier returns',
    singular: 'Supplier return',
    short: 'Return',
    description: 'Materials sent back to a supplier because they were damaged, extra or wrong.',
    addLabel: 'Add return',
    searchPlaceholder: 'Search supplier returns…',
    emptyMessage: 'No supplier returns yet.',
    icon: 'materialReturn',
    route: '/dashboard/inventory/returns',
    columns: ['code', 'store', 'supplier', 'reason', 'date', 'status']
  }
};

export const RETURN_REASON_OPTIONS = [
  { value: 'DAMAGED', label: 'Damaged' },
  { value: 'EXCESS', label: 'Excess' },
  { value: 'WRONG_ITEM', label: 'Wrong item' },
  { value: 'QUALITY', label: 'Quality reject' },
  { value: 'OTHER', label: 'Other' }
];

export function nextWarehouseDocStatus(status) {
  if (status === 'DRAFT') return { label: 'Post', status: 'POSTED' };
  if (status === 'POSTED') return { label: 'Close', status: 'CLOSED' };
  return null;
}
