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
    description: 'Runs orders, production and purchasing'
  },
  { id: 'role-store', name: 'Store keeper', description: 'Receives, issues and counts stock' }
];

export const users = [
  {
    id: 'user-1',
    firstName: 'Hamza',
    lastName: 'Sheikh',
    email: 'owner@factory.example',
    roleId: 'role-owner'
  },
  {
    id: 'user-2',
    firstName: 'Ayesha',
    lastName: 'Malik',
    email: 'manager@factory.example',
    roleId: 'role-manager'
  },
  {
    id: 'user-3',
    firstName: 'Usman',
    lastName: 'Tariq',
    email: 'store@factory.example',
    roleId: 'role-store'
  }
];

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
