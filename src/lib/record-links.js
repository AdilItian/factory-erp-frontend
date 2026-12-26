const PAGES = {
  salesOrders: (id) => `/dashboard/sales/orders/${id}`,
  workOrders: (id) => `/dashboard/production/work-orders/${id}`,
  purchaseOrders: (id) => `/dashboard/purchasing/orders/${id}`,
  materialRequests: (id) => `/dashboard/inventory/requests/${id}`,
  items: (id) => `/dashboard/items/${id}`,
  batches: (id) => `/dashboard/inventory/batches/${id}`,
  customers: (id) => `/dashboard/sales/customers/${id}`,
  suppliers: (id) => `/dashboard/purchasing/suppliers/${id}`,
  invoices: (id) => `/dashboard/finance/invoices/${id}`,
  boms: (id) => `/dashboard/production/boms/${id}`,
  deliveries: () => '/dashboard/sales/deliveries',
  posSales: () => '/dashboard/sales/pos/history',
  posReturns: () => '/dashboard/sales/pos/returns',
  mrns: () => '/dashboard/inventory/mrn',
  mins: () => '/dashboard/inventory/min',
  transfers: () => '/dashboard/inventory/transfers',
  returns: () => '/dashboard/inventory/returns',
  gatePasses: () => '/dashboard/production/gate-passes'
};

/** The page that shows a record. The one place that knows entity → route. */
export function recordHref(entity, id) {
  return id && PAGES[entity] ? PAGES[entity](id) : null;
}
