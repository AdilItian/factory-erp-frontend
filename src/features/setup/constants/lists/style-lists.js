import { link, number, text } from './field-types.js';

/** A list with nothing but a code and a name. */
const plain = (key, title, one, description, example) => ({
  key,
  title,
  one,
  description,
  example,
  fields: []
});

export const STYLE_LISTS = [
  plain('styles', 'Styles', 'style', 'The look, such as casual or formal.', 'Casual'),
  {
    ...plain(
      'dimensions',
      'Dimensions',
      'dimension',
      'Outer measurements, for bags, cartons and similar.',
      'Carton 24 pieces'
    ),
    fields: [
      number('length', 'Length', { placeholder: '60' }),
      number('width', 'Width', { placeholder: '40' }),
      number('height', 'Height', { placeholder: '40' }),
      text('unit', 'Measured in', { placeholder: 'cm' })
    ]
  },
  plain('sleeves', 'Sleeves', 'sleeve', 'Sleeve lengths and shapes.', 'Half sleeve'),
  plain('materials', 'Materials', 'material', 'What it is made of.', 'Cotton'),
  plain(
    'contents',
    'Contents',
    'content',
    'The exact mix printed on the care label.',
    '60% cotton, 40% polyester'
  ),
  plain(
    'fabric-counts',
    'Fabric counts',
    'fabric count',
    'Thread count and yarn size of a fabric.',
    '40 x 40, 100 x 80'
  ),
  plain('fabric-weaves', 'Fabric weaves', 'fabric weave', 'How it is woven.', 'Twill'),
  plain(
    'fabric-finishes',
    'Fabric finishes',
    'fabric finish',
    'Treatments after weaving or knitting.',
    'Enzyme wash'
  ),
  plain(
    'item-groups',
    'Item groups',
    'item group',
    'Your own groups for pricing and planning.',
    'Core range'
  ),
  plain('collars', 'Collars', 'collar', 'Collar and neck shapes.', 'Polo collar'),
  plain('cuffs', 'Cuff styles', 'cuff style', 'How the cuff is made.', 'Ribbed cuff'),
  {
    ...plain(
      'manufacturers',
      'Manufacturers',
      'manufacturer',
      'Who makes the item, when it is not you.',
      'Lahore Textile Mills'
    ),
    fields: [
      link('countryId', 'Country', 'countries'),
      text('phone', 'Phone', { placeholder: '+92 42 1110000' })
    ]
  },
  plain(
    'garment-styles',
    'Garment styles',
    'garment style',
    'The kind of garment, such as hoodie or kurti.',
    'Hoodie'
  )
];
