export const locations = [
  {
    id: 'loc-lhr',
    code: 'FAC-LHR',
    name: 'Lahore Factory',
    type: 'FACTORY',
    city: 'Lahore',
    country: 'Pakistan',
    addressLine: 'Kot Lakhpat Industrial Estate',
    phone: '+92 42 1110000',
    gatePassRequiredOnDispatch: true
  },
  {
    id: 'loc-wh',
    code: 'WH-LHR',
    name: 'Lahore Warehouse',
    type: 'WAREHOUSE',
    city: 'Lahore',
    country: 'Pakistan',
    addressLine: 'Ferozepur Road',
    gatePassRequiredOnDispatch: true
  },
  {
    id: 'loc-isb',
    code: 'OUT-ISB',
    name: 'Islamabad Outlet',
    type: 'OUTLET',
    city: 'Islamabad',
    country: 'Pakistan',
    addressLine: 'Blue Area',
    gatePassRequiredOnDispatch: false
  },
  {
    id: 'loc-lhr-out',
    code: 'OUT-LHR',
    name: 'Lahore Outlet',
    type: 'OUTLET',
    city: 'Lahore',
    country: 'Pakistan',
    addressLine: 'Gulberg III',
    gatePassRequiredOnDispatch: false
  }
];

export const stores = [
  {
    id: 'store-raw',
    code: 'RAW',
    name: 'Raw Material Store',
    type: 'RAW',
    locationId: 'loc-lhr',
    isDefault: true
  },
  {
    id: 'store-fg',
    code: 'FG',
    name: 'Finished Goods Store',
    type: 'FINISHED_GOODS',
    locationId: 'loc-lhr',
    isDefault: true
  },
  { id: 'store-scrap', code: 'SCRAP', name: 'Scrap Store', type: 'SCRAP', locationId: 'loc-lhr' },
  {
    id: 'store-isb',
    code: 'ISB-FLOOR',
    name: 'Islamabad Outlet Floor',
    type: 'OUTLET_FLOOR',
    locationId: 'loc-isb',
    isDefault: true
  },
  {
    id: 'store-lhr-out',
    code: 'LHR-FLOOR',
    name: 'Lahore Outlet Floor',
    type: 'OUTLET_FLOOR',
    locationId: 'loc-lhr-out',
    isDefault: true
  }
];

export const departments = [
  {
    id: 'dep-prod',
    code: 'PROD',
    name: 'Production',
    description: 'Cutting to packing',
    locationId: 'loc-lhr'
  },
  {
    id: 'dep-store',
    code: 'STORE',
    name: 'Stores',
    description: 'Receiving and issuing materials',
    locationId: 'loc-lhr'
  },
  {
    id: 'dep-qc',
    code: 'QC',
    name: 'Quality',
    description: 'Checks before packing',
    locationId: 'loc-lhr'
  },
  {
    id: 'dep-buy',
    code: 'BUY',
    name: 'Purchasing',
    description: 'Suppliers and orders',
    locationId: null
  },
  {
    id: 'dep-sales',
    code: 'SALES',
    name: 'Sales',
    description: 'Customers and outlets',
    locationId: null
  }
];

export const roles = [
  { id: 'role-owner', name: 'Owner', description: 'Sees results, money and every report' },
  {
    id: 'role-manager',
    name: 'Factory manager',
    description: 'Plans jobs, asks stores for materials and runs production'
  },
  { id: 'role-store', name: 'Store keeper', description: 'Receives, issues and counts stock' },
  { id: 'role-sales', name: 'Sales', description: 'Takes customer orders and sends them out' },
  { id: 'role-buyer', name: 'Purchasing', description: 'Orders materials from suppliers' },
  {
    id: 'role-accounts',
    name: 'Accountant',
    description: 'Collects from customers and pays suppliers'
  }
];

/**
 * `desk` splits a team by the part of the job each person does and `storeIds` says which stores
 * a keeper looks after. Both decide who is told about something, see domain/people.js.
 */
export const users = [
  ['user-1', 'Hamza', 'Sheikh', 'role-owner', 'Owner', 'owner'],
  ['user-2', 'Ayesha', 'Malik', 'role-manager', 'Production manager', 'manager'],
  ['user-4', 'Bilal', 'Ahmed', 'role-manager', 'Finishing manager', 'finishing'],
  ['user-3', 'Usman', 'Tariq', 'role-store', 'Raw material store', 'store', ['store-raw']],
  ['user-5', 'Nadia', 'Aslam', 'role-store', 'Finished goods store', 'goods', ['store-fg']],
  [
    'user-6',
    'Kamran',
    'Yousaf',
    'role-store',
    'Outlet stores',
    'outlets',
    ['store-isb', 'store-lhr-out']
  ],
  ['user-7', 'Sana', 'Javed', 'role-sales', 'Wholesale sales', 'sales'],
  ['user-8', 'Fahad', 'Iqbal', 'role-sales', 'Outlet sales', 'outlet.sales'],
  ['user-9', 'Imran', 'Qureshi', 'role-buyer', 'Purchase officer', 'purchasing'],
  ['user-10', 'Rabia', 'Khan', 'role-accounts', 'Customer accounts', 'invoices', [], 'invoices'],
  ['user-11', 'Zain', 'Abbas', 'role-accounts', 'Supplier accounts', 'bills', [], 'bills']
].map(([id, firstName, lastName, roleId, jobTitle, mailbox, storeIds = [], desk = '']) => ({
  id,
  firstName,
  lastName,
  roleId,
  jobTitle,
  email: `${mailbox}@factory.example`,
  storeIds,
  desk
}));

/** Cost per unit covers labour and overhead at the station. */
export const workCenters = [
  {
    id: 'wc-cut',
    code: 'CUT',
    name: 'Cutting',
    type: 'CUTTING',
    capacityPerDay: 900,
    costPerUnit: 18
  },
  {
    id: 'wc-emb',
    code: 'EMB',
    name: 'Embroidery',
    type: 'OTHER',
    capacityPerDay: 260,
    costPerUnit: 95
  },
  {
    id: 'wc-sew',
    code: 'SEW',
    name: 'Stitching',
    type: 'SEWING',
    capacityPerDay: 650,
    costPerUnit: 85
  },
  {
    id: 'wc-wash',
    code: 'WASH',
    name: 'Washing',
    type: 'OTHER',
    capacityPerDay: 450,
    costPerUnit: 60
  },
  {
    id: 'wc-fin',
    code: 'FIN',
    name: 'Finishing',
    type: 'FINISHING',
    capacityPerDay: 750,
    costPerUnit: 22
  },
  {
    id: 'wc-qc',
    code: 'QC',
    name: 'Quality check',
    type: 'QC',
    capacityPerDay: 800,
    costPerUnit: 10
  },
  {
    id: 'wc-pack',
    code: 'PACK',
    name: 'Packing',
    type: 'PACKING',
    capacityPerDay: 1000,
    costPerUnit: 9
  }
].map((row) => ({ ...row, locationId: 'loc-lhr' }));
