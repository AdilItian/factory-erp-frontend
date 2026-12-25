const OWNER = ['owner'];
const OFFICE = ['owner', 'manager'];
const EVERYONE = ['owner', 'manager', 'store'];

/**
 * The menu, and who sees what. `roles` on a page also decides who may open it,
 * including its detail pages (see lib/access.js). `group` is the heading a section sits under.
 */
export const NAV_SECTIONS = [
  {
    id: 'overview',
    items: [
      { title: 'Dashboard', url: '/dashboard/overview', icon: 'dashboard', roles: EVERYONE },
      { title: 'Order tracking', url: '/dashboard/tracking', icon: 'compass', roles: OFFICE },
      {
        title: 'Can we make it?',
        url: '/dashboard/production/planning',
        icon: 'sparkles',
        roles: OFFICE
      },
      { title: 'Reports', url: '/dashboard/reports', icon: 'trendingUp', roles: EVERYONE },
      { title: 'Alerts', url: '/dashboard/alerts', icon: 'notification', roles: EVERYONE },
      { title: 'Activity', url: '/dashboard/activity', icon: 'clock', roles: OFFICE }
    ]
  },
  {
    id: 'sales',
    title: 'Sales',
    icon: 'salesOrder',
    group: 'Daily work',
    items: [
      { title: 'Orders', url: '/dashboard/sales/orders', roles: OFFICE },
      { title: 'Customers', url: '/dashboard/sales/customers', roles: OFFICE },
      { title: 'Deliveries', url: '/dashboard/sales/deliveries', roles: EVERYONE },
      { title: 'Outlet counter', url: '/dashboard/sales/pos', roles: OFFICE },
      { title: 'Outlet sales', url: '/dashboard/sales/pos/history', roles: OFFICE },
      { title: 'Outlet returns', url: '/dashboard/sales/pos/returns', roles: OFFICE }
    ]
  },
  {
    id: 'production',
    title: 'Production',
    icon: 'production',
    group: 'Daily work',
    items: [
      { title: 'Factory board', url: '/dashboard/production/board', roles: OFFICE },
      { title: 'Work orders', url: '/dashboard/production', roles: OFFICE },
      { title: 'Recipes', url: '/dashboard/production/boms', roles: OFFICE },
      { title: 'Recipe templates', url: '/dashboard/production/bom-templates', roles: OFFICE },
      { title: 'Stations', url: '/dashboard/production/work-centers', roles: OFFICE }
    ]
  },
  {
    id: 'stock',
    title: 'Stock',
    icon: 'warehouse',
    group: 'Daily work',
    items: [
      { title: 'Items', url: '/dashboard/items', roles: EVERYONE },
      { title: 'Stock on hand', url: '/dashboard/inventory', roles: EVERYONE },
      { title: 'Material planning', url: '/dashboard/inventory/planning', roles: EVERYONE },
      { title: 'Batches', url: '/dashboard/inventory/batches', roles: EVERYONE },
      { title: 'Movements', url: '/dashboard/inventory/ledger', roles: EVERYONE }
    ]
  },
  {
    id: 'goods',
    title: 'Goods in and out',
    icon: 'transfer',
    group: 'Daily work',
    items: [
      { title: 'Goods received', url: '/dashboard/inventory/mrn', roles: EVERYONE },
      { title: 'Goods issued', url: '/dashboard/inventory/min', roles: EVERYONE },
      { title: 'Transfers', url: '/dashboard/inventory/transfers', roles: EVERYONE },
      { title: 'Supplier returns', url: '/dashboard/inventory/returns', roles: EVERYONE },
      { title: 'Gate passes', url: '/dashboard/production/gate-passes', roles: EVERYONE }
    ]
  },
  {
    id: 'purchasing',
    title: 'Purchasing',
    icon: 'purchaseOrder',
    group: 'Daily work',
    items: [
      { title: 'Purchase orders', url: '/dashboard/purchasing/orders', roles: EVERYONE },
      { title: 'Suppliers', url: '/dashboard/purchasing/suppliers', roles: EVERYONE }
    ]
  },
  {
    id: 'finance',
    title: 'Money',
    icon: 'billing',
    group: 'Business',
    items: [
      { title: 'Invoices', url: '/dashboard/finance/invoices', roles: OWNER },
      { title: 'Supplier bills', url: '/dashboard/finance/bills', roles: OWNER },
      { title: 'Payments', url: '/dashboard/finance/payments', roles: OWNER }
    ]
  },
  {
    id: 'setup',
    title: 'Setup',
    icon: 'settings',
    group: 'Business',
    items: [
      { title: 'Categories', url: '/dashboard/item-categories', roles: OFFICE },
      { title: 'Sizes, colours and more', url: '/dashboard/attributes', roles: OFFICE },
      { title: 'Units', url: '/dashboard/uoms', roles: OFFICE },
      { title: 'Locations', url: '/dashboard/locations', roles: OFFICE },
      { title: 'Stores', url: '/dashboard/stores', roles: EVERYONE },
      { title: 'Departments', url: '/dashboard/departments', roles: OFFICE },
      { title: 'Factory map', url: '/dashboard/factory', roles: OFFICE },
      { title: 'Users', url: '/dashboard/users', roles: OWNER },
      { title: 'Roles', url: '/dashboard/roles', roles: OWNER }
    ]
  }
];

/** Working pages kept out of the menu for now. Move one into NAV_SECTIONS to show it. */
export const HIDDEN_PAGES = [
  { title: 'Projects', url: '/dashboard/projects', roles: OWNER },
  { title: 'My tasks', url: '/dashboard/tasks', roles: OWNER }
];
