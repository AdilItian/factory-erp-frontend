const OWNER = ['owner'];
const OFFICE = ['owner', 'manager'];
const ORDERS = ['owner', 'manager', 'sales'];
const MONEY = ['owner', 'accounts'];
const TRADE = ['owner', 'manager', 'sales', 'accounts'];
const STOCK = ['owner', 'manager', 'store', 'buyer', 'accounts'];
const MATERIALS = ['owner', 'manager', 'store', 'buyer'];
const EVERYONE = ['owner', 'manager', 'store', 'sales', 'buyer', 'accounts'];

/**
 * The section being worked on. The menu shows only this one until its switch is turned off.
 * Use another section's id to move on, or null to always show the full menu.
 */
export const CURRENT_MODULE = 'setup';

/**
 * The menu, and who sees what. `roles` on a page also decides who may open it,
 * including its detail pages (see lib/access.js). `group` is the heading a section sits under.
 */
export const NAV_SECTIONS = [
  {
    id: 'overview',
    items: [
      { title: 'Dashboard', url: '/dashboard/overview', icon: 'dashboard', roles: EVERYONE },
      { title: 'Inbox', url: '/dashboard/inbox', icon: 'inbox', roles: EVERYONE },
      {
        title: 'Material requests',
        url: '/dashboard/inventory/requests',
        icon: 'request',
        roles: MATERIALS
      },
      { title: 'Order tracking', url: '/dashboard/tracking', icon: 'compass', roles: ORDERS },
      {
        title: 'Can we make it?',
        url: '/dashboard/production/planning',
        icon: 'sparkles',
        roles: ORDERS
      },
      { title: 'Reports', url: '/dashboard/reports', icon: 'trendingUp', roles: EVERYONE },
      { title: 'Alerts', url: '/dashboard/alerts', icon: 'warning', roles: EVERYONE },
      { title: 'Activity', url: '/dashboard/activity', icon: 'clock', roles: OFFICE }
    ]
  },
  {
    id: 'sales',
    title: 'Sales',
    icon: 'salesOrder',
    group: 'Daily work',
    items: [
      { title: 'Orders', url: '/dashboard/sales/orders', roles: TRADE },
      { title: 'Customers', url: '/dashboard/sales/customers', roles: TRADE },
      {
        title: 'Deliveries',
        url: '/dashboard/sales/deliveries',
        roles: ['owner', 'manager', 'store', 'sales', 'accounts']
      },
      { title: 'Outlet counter', url: '/dashboard/sales/pos', roles: ORDERS },
      { title: 'Outlet sales', url: '/dashboard/sales/pos/history', roles: TRADE },
      { title: 'Outlet returns', url: '/dashboard/sales/pos/returns', roles: TRADE }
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
      { title: 'Material planning', url: '/dashboard/inventory/planning', roles: MATERIALS },
      { title: 'Batches', url: '/dashboard/inventory/batches', roles: STOCK },
      { title: 'Movements', url: '/dashboard/inventory/ledger', roles: STOCK }
    ]
  },
  {
    id: 'goods',
    title: 'Goods in and out',
    icon: 'transfer',
    group: 'Daily work',
    items: [
      { title: 'Goods received', url: '/dashboard/inventory/mrn', roles: STOCK },
      { title: 'Goods issued', url: '/dashboard/inventory/min', roles: STOCK },
      { title: 'Transfers', url: '/dashboard/inventory/transfers', roles: STOCK },
      { title: 'Supplier returns', url: '/dashboard/inventory/returns', roles: STOCK },
      {
        title: 'Gate passes',
        url: '/dashboard/production/gate-passes',
        roles: ['owner', 'manager', 'store', 'sales']
      }
    ]
  },
  {
    id: 'purchasing',
    title: 'Purchasing',
    icon: 'purchaseOrder',
    group: 'Daily work',
    items: [
      { title: 'Purchase orders', url: '/dashboard/purchasing/orders', roles: STOCK },
      { title: 'Suppliers', url: '/dashboard/purchasing/suppliers', roles: STOCK }
    ]
  },
  {
    id: 'finance',
    title: 'Money',
    icon: 'billing',
    group: 'Business',
    items: [
      { title: 'Invoices', url: '/dashboard/finance/invoices', roles: MONEY },
      { title: 'Supplier bills', url: '/dashboard/finance/bills', roles: MONEY },
      { title: 'Payments', url: '/dashboard/finance/payments', roles: MONEY }
    ]
  },
  {
    id: 'setup',
    title: 'Setup',
    icon: 'settings',
    group: 'Business',
    items: [
      { title: 'All setup', url: '/dashboard/setup', roles: OFFICE },
      { title: 'Categories', url: '/dashboard/item-categories', roles: OFFICE },
      { title: 'Extra item fields', url: '/dashboard/attributes', roles: OFFICE },
      { title: 'Units', url: '/dashboard/uoms', roles: OFFICE },
      { title: 'Locations', url: '/dashboard/locations', roles: OFFICE },
      { title: 'Stores', url: '/dashboard/stores', roles: ['owner', 'manager', 'store'] },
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
