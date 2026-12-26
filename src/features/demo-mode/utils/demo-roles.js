/** What kind of work someone does. `id` decides the menu, the dashboard and the buttons. */
export const DEMO_ROLES = [
  { id: 'owner', label: 'Owner', description: 'Results, money and every report' },
  { id: 'manager', label: 'Factory manager', description: 'Plans jobs and runs production' },
  { id: 'store', label: 'Store keeper', description: 'Receives, issues and counts stock' },
  { id: 'sales', label: 'Sales', description: 'Takes orders and sends them out' },
  { id: 'buyer', label: 'Purchasing', description: 'Orders materials from vendors' },
  { id: 'accounts', label: 'Accountant', description: 'Collects and pays the money' }
];

export const demoRole = (id) => DEMO_ROLES.find((role) => role.id === id) ?? DEMO_ROLES[0];
