import dynamic from 'next/dynamic';

const sheet = (load, name) => dynamic(() => load().then((module) => module[name]), { ssr: false });

/** What "Add new" offers. `page` decides who sees it: whoever may open that page. */
export const NEW_RECORDS = [
  {
    label: 'Sales order',
    icon: 'salesOrder',
    page: '/dashboard/sales/orders',
    Sheet: sheet(
      () => import('@/features/sales/components/sales-order-form-sheets'),
      'SalesOrderFormSheet'
    )
  },
  {
    label: 'Work order',
    icon: 'production',
    page: '/dashboard/production',
    Sheet: sheet(
      () => import('@/features/production/components/work-order-form-sheet'),
      'WorkOrderFormSheet'
    )
  },
  {
    label: 'Purchase order',
    icon: 'purchaseOrder',
    page: '/dashboard/purchasing/orders',
    Sheet: sheet(
      () => import('@/features/purchasing/components/purchase-order-form-sheets'),
      'PurchaseOrderFormSheet'
    )
  },
  {
    label: 'Item',
    icon: 'boxes',
    page: '/dashboard/items',
    Sheet: sheet(() => import('@/features/items/components/item-form-sheets'), 'ItemFormSheet')
  },
  {
    label: 'Customer',
    icon: 'user',
    page: '/dashboard/sales/customers',
    Sheet: sheet(
      () => import('@/features/sales/components/customer-form-sheet'),
      'CustomerFormSheet'
    )
  },
  {
    label: 'Supplier',
    icon: 'warehouse',
    page: '/dashboard/purchasing/suppliers',
    Sheet: sheet(
      () => import('@/features/purchasing/components/supplier-form-sheet'),
      'SupplierFormSheet'
    )
  }
];
