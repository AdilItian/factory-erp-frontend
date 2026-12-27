import { colour, date, link, links, number, required } from './field-types.js';

export const PRODUCT_LISTS = [
  {
    key: 'parent-items',
    title: 'Parent items',
    one: 'parent item',
    description: 'One style or model that groups all its sizes and colours.',
    example: 'Summer polo 2027',
    fields: [
      link('categoryId', 'Category', 'itemCategories'),
      link('brandId', 'Brand', 'brands'),
      link('seasonId', 'Season', 'seasons'),
      link('sizeSetId', 'Size set', 'size-sets'),
      links('itemIds', 'Items in this group', 'items', { oneOwner: true })
    ]
  },
  {
    key: 'brands',
    title: 'Brands',
    one: 'brand',
    description: 'Names you sell under, your own or a customer’s.',
    example: 'Rang',
    fields: []
  },
  {
    key: 'sub-brands',
    title: 'Sub brands',
    one: 'sub brand',
    description: 'Lines inside a brand, such as a premium range.',
    example: 'Rang Festive',
    hint: 'brandId',
    fields: [link('brandId', 'Brand', 'brands', required)]
  },
  {
    key: 'colours',
    title: 'Colours',
    one: 'colour',
    description: 'Colours to choose from. Also used for item variants.',
    example: 'Sky blue',
    fields: [colour('swatch', 'Shade')]
  },
  {
    key: 'item-classes',
    title: 'Item classes',
    one: 'item class',
    description: 'How important an item is, such as A for the best sellers.',
    example: 'A, best sellers',
    fields: []
  },
  {
    key: 'designs',
    title: 'Designs',
    one: 'design',
    description: 'Prints, patterns and artwork.',
    example: 'Floral block print',
    fields: [link('seasonId', 'Season', 'seasons')]
  },
  {
    key: 'cost-centers',
    title: 'Cost centers',
    one: 'cost center',
    description: 'Parts of the business that costs are counted against.',
    example: 'Stitching floor',
    fields: [link('departmentId', 'Department', 'departments')]
  },
  {
    key: 'seasons',
    title: 'Seasons',
    one: 'season',
    description: 'Selling seasons, with the dates they run.',
    example: 'Summer 2027',
    fields: [date('startsOn', 'Starts'), date('endsOn', 'Ends', { notBefore: 'startsOn' })]
  },
  {
    key: 'sizes',
    title: 'Sizes',
    one: 'size',
    description: 'Every size you make. Also used for item variants.',
    example: '3XL',
    fields: [number('sortOrder', 'Place in the list', { placeholder: '7' })]
  },
  {
    key: 'bins',
    title: 'Bins',
    one: 'bin',
    description: 'Shelves and racks inside a store.',
    example: 'Rack A, shelf 1',
    hint: 'storeId',
    fields: [link('storeId', 'Store', 'stores', required)]
  },
  {
    key: 'fits',
    title: 'Fits',
    one: 'fit',
    description: 'How a product is cut, such as slim or regular.',
    example: 'Relaxed fit',
    fields: []
  },
  {
    key: 'size-sets',
    title: 'Size sets',
    one: 'size set',
    description: 'Sizes that are made and sold together.',
    example: 'Kids 2 to 8',
    fields: [links('sizeIds', 'Sizes in this set', 'sizes', required)]
  },
  {
    key: 'size-set-map',
    title: 'Size set map',
    one: 'size set rule',
    description: 'Which size set each category uses, for all brands or for one.',
    hasName: false,
    unique: ['categoryId', 'brandId'],
    fields: [
      link('categoryId', 'Category', 'itemCategories', required),
      link('brandId', 'Brand', 'brands', { empty: 'All brands' }),
      link('sizeSetId', 'Size set', 'size-sets', required)
    ]
  }
];
