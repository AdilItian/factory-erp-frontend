import { choice, date, link, number, percent, required, text } from './field-types.js';

const phone = text('phone', 'Phone', { placeholder: '+92 300 0000000' });

export const ADDRESS_LISTS = [
  {
    key: 'cities',
    title: 'Cities',
    one: 'city',
    description: 'Cities you buy from, sell to and deliver to.',
    example: 'Sialkot',
    hint: 'stateId',
    fields: [link('stateId', 'State or province', 'states', required)]
  },
  {
    key: 'areas',
    title: 'Areas',
    one: 'area',
    description: 'Parts of a city, for deliveries and sales routes.',
    example: 'Gulberg',
    hint: 'cityId',
    fields: [
      link('cityId', 'City', 'cities', required),
      text('postalCode', 'Postal code', { placeholder: '54000' })
    ]
  },
  {
    key: 'states',
    title: 'States and provinces',
    one: 'state or province',
    description: 'States and provinces inside a country.',
    example: 'Punjab',
    hint: 'countryId',
    fields: [link('countryId', 'Country', 'countries', required)]
  },
  {
    key: 'countries',
    title: 'Countries',
    one: 'country',
    description: 'Countries you trade with, and the money they use.',
    example: 'Pakistan',
    fields: [
      text('dialCode', 'Phone code', { placeholder: '+92' }),
      link('currencyId', 'Currency', 'currencies')
    ]
  },
  {
    key: 'carriers',
    title: 'Carriers',
    one: 'carrier',
    description: 'Transport and courier companies that move your goods.',
    example: 'City Cargo',
    fields: [text('contactName', 'Contact person', { placeholder: 'Ali Raza' }), phone]
  }
];

export const PARTY_LISTS = [
  {
    key: 'employees',
    title: 'Employees',
    one: 'employee',
    description: 'Everyone who works for you. Only people under Users can sign in.',
    example: 'Asma Noor',
    fields: [
      link('designationId', 'Designation', 'designations'),
      link('departmentId', 'Department', 'departments'),
      link('locationId', 'Works at', 'locations'),
      phone,
      date('joinedOn', 'Joined on', { inTable: false })
    ]
  },
  {
    key: 'subsidiaries',
    title: 'Subsidiary codes',
    one: 'subsidiary code',
    description: 'Others you owe or who owe you, such as contractors and banks.',
    example: 'Bright Embroidery Works',
    fields: [
      link('groupId', 'Subsidiary group', 'subsidiary-groups', required),
      phone,
      link('cityId', 'City', 'cities')
    ]
  },
  {
    key: 'subsidiary-groups',
    title: 'Subsidiary groups',
    one: 'subsidiary group',
    description: 'Groups that keep these accounts apart in your books.',
    example: 'Contractors',
    fields: [
      choice(
        'kind',
        'Kind',
        [
          { value: 'CUSTOMER', label: 'Customers' },
          { value: 'SUPPLIER', label: 'Vendors' },
          { value: 'EMPLOYEE', label: 'Employees' },
          { value: 'OTHER', label: 'Others' }
        ],
        required
      )
    ]
  },
  {
    key: 'designations',
    title: 'Designations',
    one: 'designation',
    description: 'Job titles, such as cutter or line supervisor.',
    example: 'Line supervisor',
    fields: [link('departmentId', 'Department', 'departments')]
  }
];

export const TERMS_LISTS = [
  {
    key: 'currencies',
    title: 'Currencies',
    one: 'currency',
    description: 'Money you trade in, and what each is worth in PKR.',
    example: 'Euro',
    fields: [
      text('symbol', 'Symbol', { placeholder: '€' }),
      number('rate', 'Worth in PKR', { ...required, above: 0, placeholder: '300' })
    ]
  },
  {
    key: 'taxes',
    title: 'Taxes',
    one: 'tax',
    description: 'Tax rates for sales and purchases.',
    example: 'Sales tax',
    fields: [
      percent('rate', 'Rate', { ...required, placeholder: '18' }),
      choice(
        'appliesTo',
        'Used on',
        [
          { value: 'BOTH', label: 'Sales and purchases' },
          { value: 'SALES', label: 'Sales only' },
          { value: 'PURCHASES', label: 'Purchases only' }
        ],
        required
      )
    ]
  },
  {
    key: 'credit-terms',
    title: 'Credit terms',
    one: 'credit term',
    description: 'How long, and up to what amount, a customer may owe you.',
    example: 'Net 30',
    fields: [
      number('days', 'Days to pay', { ...required, whole: true, placeholder: '30' }),
      number('creditLimit', 'Most they may owe, PKR', { placeholder: '500000', money: true })
    ]
  },
  {
    key: 'payment-terms',
    title: 'Payment terms',
    one: 'payment term',
    description: 'How a payment is split, such as half in advance.',
    example: '50% in advance',
    fields: [
      percent('advancePercent', 'Paid in advance', { placeholder: '50' }),
      number('days', 'Days for the rest', { whole: true, placeholder: '15' })
    ]
  },
  {
    key: 'delivery-methods',
    title: 'Delivery methods',
    one: 'delivery method',
    description: 'Ways goods reach the customer.',
    example: 'Own truck',
    fields: [
      link('carrierId', 'Carrier', 'carriers'),
      number('days', 'Usual days', { whole: true, placeholder: '3' })
    ]
  }
];
