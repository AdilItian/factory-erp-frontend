import { findSetupList } from './setup-lists.js';

/** An entry backed by a setup list. `was` is its name in the old system, so search finds it. */
const list = (key, was) => {
  const { title, description } = findSetupList(key);
  return { title, description, was, href: `/dashboard/setup/${key}`, countKey: key };
};
const page = (title, was, href, description, countKey) => ({
  title,
  was,
  href,
  description,
  countKey
});

/** The setup page, group by group, in the order of the old system's Files tab. */
export const SETUP_GROUPS = [
  {
    title: 'Product group',
    entries: [
      page(
        'Hierarchy',
        'Hierarchy',
        '/dashboard/item-categories',
        'Categories and the ones inside them.',
        'itemCategories'
      ),
      list('parent-items', 'Parent Item'),
      page(
        'Item codes',
        'Item Code',
        '/dashboard/items',
        'Every material you buy and product you sell.',
        'items'
      ),
      page(
        'Print labels',
        'Print Labels',
        '/dashboard/setup/print-labels',
        'Barcode labels with the name and price.'
      ),
      page(
        'Print serials',
        'Print Serials',
        '/dashboard/setup/print-serials',
        'A different number for every single piece.',
        'serialRuns'
      )
    ]
  },
  {
    title: 'Product attributes',
    entries: [
      list('brands', 'Brands'),
      list('colours', 'Colors'),
      list('designs', 'Design'),
      list('seasons', 'Season'),
      list('sizes', 'Sizes'),
      list('sub-brands', 'Sub Brands'),
      list('item-classes', 'Item Class'),
      list('cost-centers', 'Cost Center'),
      page(
        'Units of measure',
        'Unit of Measurement',
        '/dashboard/uoms',
        'Piece, kilogram, metre and so on.',
        'uoms'
      ),
      list('bins', 'Bin(s)'),
      page(
        'Departments',
        'Departments',
        '/dashboard/departments',
        'Teams in the factory and office.',
        'departments'
      ),
      page(
        'Unit conversion',
        'UoM Conversion',
        '/dashboard/uoms#conversions',
        'How units convert, such as 1 dozen to 12 pieces.',
        'uomConversions'
      ),
      list('fits', 'Fit'),
      list('size-sets', 'Size Set'),
      list('size-set-map', 'Size Set Map')
    ]
  },
  {
    title: 'Address',
    entries: [
      list('cities', 'City Code'),
      list('areas', 'Area'),
      list('states', 'State'),
      list('countries', 'Country'),
      list('carriers', 'Carrier Code')
    ]
  },
  {
    title: 'Subsidiary maintenance',
    entries: [
      page(
        'Customers',
        'Customer Code',
        '/dashboard/sales/customers',
        'Everyone who buys from you.',
        'customers'
      ),
      page(
        'Vendors',
        'Vendor Code',
        '/dashboard/purchasing/suppliers',
        'Everyone you buy materials from.',
        'suppliers'
      ),
      list('employees', 'Employee Code'),
      list('subsidiaries', 'Subsidiary Code'),
      list('subsidiary-groups', 'Subsidiary Group'),
      list('designations', 'Designation')
    ]
  },
  {
    title: 'Maintenance',
    entries: [
      list('currencies', 'Currency Code'),
      list('taxes', 'Tax'),
      list('credit-terms', 'Credit Terms'),
      list('payment-terms', 'Payment Term'),
      list('delivery-methods', 'Delivery Method')
    ]
  },
  {
    title: 'Other attributes',
    entries: [
      list('styles', 'Style'),
      list('dimensions', 'Dimension'),
      list('sleeves', 'Sleeves'),
      list('materials', 'Material'),
      list('contents', 'Content'),
      list('fabric-counts', 'Fabric Count'),
      list('fabric-weaves', 'Fabric Weave'),
      list('fabric-finishes', 'Fabric Finish'),
      list('item-groups', 'Item Group'),
      list('collars', 'Collar'),
      list('cuffs', 'Cuff Style'),
      list('manufacturers', 'Manufacture'),
      list('garment-styles', 'Garment Style')
    ]
  },
  {
    title: 'Reports',
    entries: [
      page(
        'Item code list',
        'Item Code',
        '/dashboard/reports/item-codes',
        'All items on one sheet, to print or download.'
      )
    ]
  },
  {
    title: 'Company',
    entries: [
      page(
        'Locations',
        '',
        '/dashboard/locations',
        'Factory, warehouses and outlets.',
        'locations'
      ),
      page('Stores', 'Warehouse', '/dashboard/stores', 'Where stock is kept.', 'stores'),
      page('Factory map', '', '/dashboard/factory', 'Your sites and stores as a picture.'),
      page(
        'Extra item fields',
        'Attributes',
        '/dashboard/attributes',
        'Your own fields for items that need more detail.',
        'attributes'
      ),
      page('Users', '', '/dashboard/users', 'Who can sign in.', 'users'),
      page('Roles', '', '/dashboard/roles', 'What each person may do.', 'roles')
    ]
  }
];

export const SETUP_ENTRIES = SETUP_GROUPS.flatMap((group) =>
  group.entries.map((entry) => ({ ...entry, group: group.title }))
);
