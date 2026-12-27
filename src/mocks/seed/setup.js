import { attributes } from './catalog.js';

/** Rows from `[id, code, name, extra]`, so a long list stays easy to read. */
const rows = (prefix, entries) =>
  entries.map(([id, code, name, extra]) => ({ id: `${prefix}-${id}`, code, name, ...extra }));

/** Rows from names alone. The code is the name in capitals. */
const named = (prefix, names) =>
  names.map((name, index) => ({
    id: `${prefix}-${index + 1}`,
    code: name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .slice(0, 16)
      .replace(/^-|-$/g, ''),
    name
  }));

const choicesOf = (id) => attributes.find((attribute) => attribute.id === id).options;
const SHADES = {
  White: '#ffffff',
  Black: '#111827',
  Navy: '#1e3a5f',
  Maroon: '#7f1d1d',
  Olive: '#6b7a3a'
};

const products = {
  sizes: choicesOf('attr-size').map(({ id, value, label }, index) => ({
    id,
    code: value,
    name: label,
    sortOrder: index + 1
  })),
  colours: choicesOf('attr-colour').map(({ id, value, label }) => ({
    id,
    code: value,
    name: label,
    swatch: SHADES[label]
  })),
  brands: rows('brand', [
    ['rang', 'RANG', 'Rang'],
    ['urban', 'URBAN', 'Urban Basics'],
    ['champs', 'CHAMPS', 'Little Champs']
  ]),
  'sub-brands': rows('sub', [
    ['festive', 'RANG-FEST', 'Rang Festive', { brandId: 'brand-rang' }],
    ['daily', 'RANG-DAILY', 'Rang Everyday', { brandId: 'brand-rang' }],
    ['active', 'URBAN-ACT', 'Urban Active', { brandId: 'brand-urban' }]
  ]),
  seasons: rows('season', [
    ['w26', 'W26', 'Winter 2026', { startsOn: '2026-10-01', endsOn: '2027-02-28' }],
    ['s27', 'S27', 'Summer 2027', { startsOn: '2027-03-01', endsOn: '2027-08-31' }],
    ['all', 'ALL', 'All year']
  ]),
  designs: rows('design', [
    ['plain', 'PLAIN', 'Plain'],
    ['floral', 'FLORAL', 'Floral block print', { seasonId: 'season-s27' }],
    ['stripe', 'STRIPE', 'Fine stripe', { seasonId: 'season-all' }],
    ['check', 'CHECK', 'Winter check', { seasonId: 'season-w26' }]
  ]),
  'item-classes': rows('class', [
    ['a', 'A', 'A, best sellers'],
    ['b', 'B', 'B, steady sellers'],
    ['c', 'C', 'C, slow sellers']
  ]),
  'cost-centers': rows('cost', [
    ['cut', 'CC-CUT', 'Cutting room', { departmentId: 'dep-prod' }],
    ['sew', 'CC-SEW', 'Stitching floor', { departmentId: 'dep-prod' }],
    ['qc', 'CC-QC', 'Quality checks', { departmentId: 'dep-qc' }],
    ['sales', 'CC-SALES', 'Sales and outlets', { departmentId: 'dep-sales' }]
  ]),
  bins: rows('bin', [
    ['a1', 'RAW-A1', 'Rack A, shelf 1', { storeId: 'store-raw' }],
    ['a2', 'RAW-A2', 'Rack A, shelf 2', { storeId: 'store-raw' }],
    ['b1', 'RAW-B1', 'Rack B, trims', { storeId: 'store-raw' }],
    ['f1', 'FG-1', 'Bay 1', { storeId: 'store-fg' }],
    ['f2', 'FG-2', 'Bay 2', { storeId: 'store-fg' }]
  ]),
  fits: named('fit', ['Slim', 'Regular', 'Relaxed', 'Oversized']),
  'size-sets': rows('set', [
    ['adult', 'ADULT', 'Adult XS to XXL', { sizeIds: choicesOf('attr-size').map(({ id }) => id) }],
    ['core', 'CORE', 'Core S to XL', { sizeIds: ['size-2', 'size-3', 'size-4', 'size-5'] }]
  ]),
  'size-set-map': [
    { id: 'map-1', categoryId: 'cat-gents-top', brandId: null, sizeSetId: 'set-adult' },
    { id: 'map-2', categoryId: 'cat-gents-bottom', brandId: null, sizeSetId: 'set-core' },
    { id: 'map-3', categoryId: 'cat-ladies-top', brandId: 'brand-rang', sizeSetId: 'set-core' },
    { id: 'map-4', categoryId: 'cat-hoodies', brandId: null, sizeSetId: 'set-adult' }
  ],
  'parent-items': rows('parent', [
    [
      'tops',
      'G-CORE-TOPS',
      'Gents everyday tops',
      {
        categoryId: 'cat-gents-top',
        brandId: 'brand-urban',
        seasonId: 'season-all',
        sizeSetId: 'set-adult',
        itemIds: ['item-tshirt', 'item-polo']
      }
    ],
    [
      'bottoms',
      'G-CORE-BTM',
      'Gents everyday bottoms',
      {
        categoryId: 'cat-gents-bottom',
        brandId: 'brand-urban',
        seasonId: 'season-all',
        sizeSetId: 'set-core',
        itemIds: ['item-jeans', 'item-chino']
      }
    ]
  ])
};

const addresses = {
  currencies: rows('cur', [
    ['pkr', 'PKR', 'Pakistani rupee', { symbol: 'PKR', rate: 1, isBase: true }],
    ['usd', 'USD', 'US dollar', { symbol: '$', rate: 280 }],
    ['aed', 'AED', 'UAE dirham', { symbol: 'AED', rate: 76 }],
    ['eur', 'EUR', 'Euro', { symbol: '€', rate: 325 }]
  ]),
  countries: rows('country', [
    ['pk', 'PK', 'Pakistan', { dialCode: '+92', currencyId: 'cur-pkr' }],
    ['ae', 'AE', 'United Arab Emirates', { dialCode: '+971', currencyId: 'cur-aed' }]
  ]),
  states: rows('state', [
    ['pb', 'PB', 'Punjab', { countryId: 'country-pk' }],
    ['sd', 'SD', 'Sindh', { countryId: 'country-pk' }],
    ['ict', 'ICT', 'Islamabad Capital Territory', { countryId: 'country-pk' }],
    ['du', 'DU', 'Dubai', { countryId: 'country-ae' }]
  ]),
  cities: rows('city', [
    ['lhr', 'LHE', 'Lahore', { stateId: 'state-pb' }],
    ['fsd', 'FSD', 'Faisalabad', { stateId: 'state-pb' }],
    ['rwp', 'RWP', 'Rawalpindi', { stateId: 'state-pb' }],
    ['mul', 'MUX', 'Multan', { stateId: 'state-pb' }],
    ['khi', 'KHI', 'Karachi', { stateId: 'state-sd' }],
    ['isb', 'ISB', 'Islamabad', { stateId: 'state-ict' }],
    ['dxb', 'DXB', 'Dubai', { stateId: 'state-du' }]
  ]),
  areas: rows('area', [
    ['kot', 'KOT-LAKHPAT', 'Kot Lakhpat', { cityId: 'city-lhr' }],
    ['gul', 'GULBERG', 'Gulberg', { cityId: 'city-lhr' }],
    ['blue', 'BLUE-AREA', 'Blue Area', { cityId: 'city-isb' }],
    ['saddar', 'SADDAR', 'Saddar', { cityId: 'city-khi' }]
  ]),
  carriers: rows('carrier', [
    ['city', 'CITY', 'City Cargo', { contactName: 'Ali Raza', phone: '+92 300 0000000' }],
    ['road', 'ROADLINE', 'Roadline Goods', { contactName: 'Noman Shah', phone: '+92 301 0000000' }],
    ['sea', 'SEAWAY', 'Seaway Freight', { contactName: 'Faiza Noor', phone: '+92 21 1110000' }]
  ])
};

const PLACE = { locationId: 'loc-lhr', phone: '+92 300 0000000' };
const employee = (id, code, name, designationId, departmentId, joinedOn, extra) => [
  id,
  code,
  name,
  { designationId, departmentId, joinedOn, ...PLACE, ...extra }
];

const people = {
  designations: rows('des', [
    ['pm', 'PROD-MGR', 'Production manager', { departmentId: 'dep-prod' }],
    ['sup', 'LINE-SUP', 'Line supervisor', { departmentId: 'dep-prod' }],
    ['cutter', 'CUTTER', 'Cutter', { departmentId: 'dep-prod' }],
    ['op', 'MACHINE-OP', 'Machine operator', { departmentId: 'dep-prod' }],
    ['keeper', 'STORE-KEEPER', 'Store keeper', { departmentId: 'dep-store' }],
    ['qc', 'QC-INSP', 'Quality inspector', { departmentId: 'dep-qc' }],
    ['sales', 'SALES-OFF', 'Sales officer', { departmentId: 'dep-sales' }]
  ]),
  employees: rows('emp', [
    employee('1', 'EMP-001', 'Ayesha Malik', 'des-pm', 'dep-prod', '2021-03-01'),
    employee('2', 'EMP-002', 'Usman Tariq', 'des-keeper', 'dep-store', '2021-08-15'),
    employee('3', 'EMP-003', 'Asma Noor', 'des-sup', 'dep-prod', '2022-02-10'),
    employee('4', 'EMP-004', 'Waqas Anjum', 'des-cutter', 'dep-prod', '2022-06-20'),
    employee('5', 'EMP-005', 'Shazia Bibi', 'des-op', 'dep-prod', '2023-01-09'),
    employee('6', 'EMP-006', 'Tahir Mehmood', 'des-op', 'dep-prod', '2023-05-02'),
    employee('7', 'EMP-007', 'Maria Yousaf', 'des-qc', 'dep-qc', '2024-04-18'),
    employee('8', 'EMP-008', 'Fahad Iqbal', 'des-sales', 'dep-sales', '2024-09-01', {
      locationId: 'loc-isb'
    })
  ]),
  'subsidiary-groups': rows('sgroup', [
    ['cus', 'CUS', 'Customers', { kind: 'CUSTOMER' }],
    ['ven', 'VEN', 'Vendors', { kind: 'SUPPLIER' }],
    ['emp', 'EMP', 'Employees', { kind: 'EMPLOYEE' }],
    ['con', 'CON', 'Contractors', { kind: 'OTHER' }],
    ['bank', 'BANK', 'Banks', { kind: 'OTHER' }]
  ]),
  subsidiaries: rows('party', [
    [
      'emb',
      'CON-EMB',
      'Bright Embroidery Works',
      { groupId: 'sgroup-con', cityId: 'city-lhr', phone: '+92 300 0000000' }
    ],
    [
      'wash',
      'CON-WASH',
      'Clear Water Washing',
      { groupId: 'sgroup-con', cityId: 'city-fsd', phone: '+92 301 0000000' }
    ],
    ['bank', 'BANK-MAIN', 'Main business account', { groupId: 'sgroup-bank', cityId: 'city-lhr' }]
  ])
};

const terms = {
  taxes: rows('tax', [
    ['gst', 'GST-18', 'Sales tax 18%', { rate: 18, appliesTo: 'BOTH' }],
    ['wht', 'WHT-5', 'Withholding tax 5%', { rate: 5, appliesTo: 'PURCHASES' }],
    ['zero', 'ZERO', 'Export, no tax', { rate: 0, appliesTo: 'SALES' }]
  ]),
  'credit-terms': rows('credit', [
    ['7', 'NET-7', 'Net 7', { days: 7, creditLimit: 200000 }],
    ['15', 'NET-15', 'Net 15', { days: 15, creditLimit: 500000 }],
    ['21', 'NET-21', 'Net 21', { days: 21, creditLimit: 750000 }],
    ['30', 'NET-30', 'Net 30', { days: 30, creditLimit: 1500000 }],
    ['45', 'NET-45', 'Net 45', { days: 45, creditLimit: 3000000 }]
  ]),
  'payment-terms': rows('pay', [
    ['cash', 'CASH', 'Cash on delivery', { advancePercent: 0, days: 0 }],
    ['full', 'ADV-100', 'All in advance', { advancePercent: 100, days: 0 }],
    ['half', 'ADV-50', '50% in advance', { advancePercent: 50, days: 15 }]
  ]),
  'delivery-methods': rows('ship', [
    ['own', 'OWN-TRUCK', 'Own truck', { days: 1 }],
    ['cargo', 'CARGO', 'By road cargo', { carrierId: 'carrier-road', days: 3 }],
    ['sea', 'SEA', 'By sea', { carrierId: 'carrier-sea', days: 21 }],
    ['pickup', 'PICKUP', 'Customer collects', { days: 0 }]
  ])
};

const styling = {
  styles: named('style', ['Casual', 'Formal', 'Sportswear', 'Uniform', 'Traditional']),
  dimensions: rows('dim', [
    ['carton', 'CTN-24', 'Carton 24 pieces', { length: 60, width: 40, height: 40, unit: 'cm' }],
    ['tote', 'TOTE', 'Tote bag', { length: 38, width: 10, height: 42, unit: 'cm' }]
  ]),
  sleeves: named('sleeve', ['Sleeveless', 'Half sleeve', 'Three-quarter', 'Full sleeve']),
  materials: named('mat', ['Cotton', 'Polyester', 'Denim', 'Fleece', 'Lawn', 'Canvas']),
  contents: rows('content', [
    ['c100', 'CO100', '100% cotton'],
    ['pc', 'CO60-PES40', '60% cotton, 40% polyester'],
    ['stretch', 'CO98-EA2', '98% cotton, 2% elastane']
  ]),
  'fabric-counts': rows('count', [
    ['40', '40X40', '40 x 40, 100 x 80'],
    ['20', '20X16', '20 x 16, 128 x 60'],
    ['30', '30S', '30s single yarn']
  ]),
  'fabric-weaves': named('weave', ['Plain weave', 'Twill', 'Satin', 'Jersey knit', 'Pique knit']),
  'fabric-finishes': named('finish', ['Enzyme wash', 'Brushed', 'Mercerised', 'Water repellent']),
  'item-groups': named('group', ['Core range', 'Seasonal', 'Made to order']),
  collars: named('collar', ['Crew neck', 'V-neck', 'Polo collar', 'Band collar', 'Hood']),
  cuffs: named('cuff', ['Ribbed cuff', 'Button cuff', 'French cuff', 'Open hem']),
  manufacturers: rows('maker', [
    ['own', 'OWN', 'Made by us', { countryId: 'country-pk' }],
    ['tex', 'LTM', 'Lahore Textile Mills', { countryId: 'country-pk', phone: '+92 42 1110000' }]
  ]),
  'garment-styles': named('garment', ['T-shirt', 'Polo', 'Hoodie', 'Jeans', 'Kurti', 'Trousers'])
};

export const setupTables = { ...products, ...addresses, ...people, ...terms, ...styling };
