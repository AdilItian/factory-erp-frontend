export const uoms = [
  { id: 'uom-pcs', code: 'PCS', name: 'Piece', symbol: 'pcs', isWhole: true },
  { id: 'uom-kg', code: 'KG', name: 'Kilogram', symbol: 'kg' },
  { id: 'uom-m', code: 'M', name: 'Metre', symbol: 'm' },
  { id: 'uom-cone', code: 'CONE', name: 'Thread cone', symbol: 'cone' },
  { id: 'uom-doz', code: 'DOZ', name: 'Dozen', symbol: 'doz', isWhole: true }
];

export const uomConversions = [
  { id: 'conv-doz', fromUomId: 'uom-doz', toUomId: 'uom-pcs', factor: 12 },
  { id: 'conv-cone', fromUomId: 'uom-cone', toUomId: 'uom-m', factor: 5000 }
];

const category = (id, code, name, parentId = null, attributeSetId = null) => ({
  id,
  code,
  name,
  parentId,
  attributeSetId
});

export const itemCategories = [
  category('cat-gents', 'GENTS', 'Gents'),
  category('cat-ladies', 'LADIES', 'Ladies'),
  category('cat-kids', 'KIDS', 'Kids'),
  category('cat-unisex', 'UNISEX', 'Unisex'),
  category('cat-gents-top', 'G-TOPS', 'Gents tops', 'cat-gents', 'set-garment'),
  category('cat-gents-bottom', 'G-BOTTOMS', 'Gents bottoms', 'cat-gents', 'set-garment'),
  category('cat-ladies-top', 'L-TOPS', 'Ladies tops', 'cat-ladies', 'set-garment'),
  category('cat-ladies-bottom', 'L-BOTTOMS', 'Ladies bottoms', 'cat-ladies', 'set-garment'),
  category('cat-hoodies', 'HOODIES', 'Hoodies', 'cat-unisex', 'set-garment'),
  category('cat-bags', 'BAGS', 'Bags', 'cat-unisex'),
  category('cat-fabric', 'FABRIC', 'Fabric', null, 'set-fabric'),
  category('cat-trims', 'TRIMS', 'Trims'),
  category('cat-packaging', 'PACKAGING', 'Packaging')
];

const options = (id, names) =>
  names.map((name, index) => ({
    id: `${id}-${index + 1}`,
    value: name.toUpperCase(),
    label: name
  }));

export const attributes = [
  {
    id: 'attr-size',
    code: 'SIZE',
    name: 'Size',
    dataType: 'ENUM',
    groupId: 'grp-garment',
    isVariantAxis: true,
    isRequired: true,
    isFilterable: true,
    options: options('size', ['XS', 'S', 'M', 'L', 'XL', 'XXL'])
  },
  {
    id: 'attr-colour',
    code: 'COLOUR',
    name: 'Colour',
    dataType: 'ENUM',
    groupId: 'grp-garment',
    isVariantAxis: true,
    isRequired: true,
    isFilterable: true,
    options: options('colour', ['White', 'Black', 'Navy', 'Maroon', 'Olive'])
  },
  {
    id: 'attr-gsm',
    code: 'GSM',
    name: 'Fabric weight',
    dataType: 'NUMBER',
    groupId: 'grp-fabric',
    isVariantAxis: false,
    isRequired: false,
    isFilterable: true,
    options: []
  },
  {
    id: 'attr-composition',
    code: 'COMP',
    name: 'Composition',
    dataType: 'TEXT',
    groupId: 'grp-fabric',
    isVariantAxis: false,
    isRequired: false,
    isFilterable: false,
    options: []
  }
];

export const attributeGroups = [
  { id: 'grp-garment', code: 'GARMENT', name: 'Garment', sortOrder: 1 },
  { id: 'grp-fabric', code: 'FABRIC', name: 'Fabric', sortOrder: 2 }
];

export const attributeSets = [
  {
    id: 'set-garment',
    code: 'GARMENT',
    name: 'Garment (size and colour)',
    attributes: [
      { attributeId: 'attr-size', isRequired: true, sortOrder: 1 },
      { attributeId: 'attr-colour', isRequired: true, sortOrder: 2 }
    ]
  },
  {
    id: 'set-fabric',
    code: 'FABRIC',
    name: 'Fabric',
    attributes: [
      { attributeId: 'attr-gsm', isRequired: false, sortOrder: 1 },
      { attributeId: 'attr-composition', isRequired: false, sortOrder: 2 }
    ]
  }
];

const material = (
  id,
  code,
  name,
  categoryId,
  baseUomId,
  purchasePrice,
  supplierId,
  reorderLevel,
  reorderQty,
  leadTimeDays,
  orderMultiple = 50
) => ({
  id,
  code,
  name,
  categoryId,
  baseUomId,
  purchasePrice,
  supplierId,
  reorderLevel,
  reorderQty,
  leadTimeDays,
  orderMultiple,
  type: categoryId === 'cat-packaging' ? 'PACKAGING' : 'RAW_MATERIAL',
  tracking: 'BATCH',
  salesPrice: 0
});

export const materials = [
  material(
    'item-fabric',
    'FAB-JERSEY-180',
    'Cotton jersey 180gsm',
    'cat-fabric',
    'uom-kg',
    1150,
    'sup-textile',
    250,
    600,
    8
  ),
  material(
    'item-pique',
    'FAB-PIQUE-220',
    'Cotton pique 220gsm',
    'cat-fabric',
    'uom-kg',
    1280,
    'sup-textile',
    200,
    500,
    8
  ),
  material(
    'item-fleece',
    'FAB-FLEECE-300',
    'Brushed fleece 300gsm',
    'cat-fabric',
    'uom-kg',
    1420,
    'sup-textile',
    250,
    600,
    10
  ),
  material(
    'item-lawn',
    'FAB-LAWN',
    'Printed lawn',
    'cat-fabric',
    'uom-m',
    340,
    'sup-textile',
    600,
    1500,
    9
  ),
  material(
    'item-denim',
    'FAB-DENIM-12',
    'Denim 12oz',
    'cat-fabric',
    'uom-m',
    690,
    'sup-denim',
    450,
    1200,
    12
  ),
  material(
    'item-twill',
    'FAB-TWILL',
    'Stretch twill',
    'cat-fabric',
    'uom-m',
    560,
    'sup-denim',
    400,
    1000,
    12
  ),
  material(
    'item-canvas',
    'FAB-CANVAS',
    'Heavy canvas',
    'cat-fabric',
    'uom-m',
    420,
    'sup-denim',
    150,
    400,
    12
  ),
  material(
    'item-rib',
    'RIB-1X1',
    '1x1 rib',
    'cat-fabric',
    'uom-kg',
    1220,
    'sup-textile',
    60,
    150,
    8,
    10
  ),
  material(
    'item-thread',
    'THREAD-40',
    'Sewing thread 40s',
    'cat-trims',
    'uom-cone',
    310,
    'sup-trim',
    60,
    200,
    5,
    10
  ),
  material(
    'item-button',
    'BTN-14L',
    'Shirt button 14L',
    'cat-trims',
    'uom-pcs',
    3,
    'sup-trim',
    3000,
    10000,
    5,
    1000
  ),
  material(
    'item-zip',
    'ZIP-NYLON-24',
    'Nylon zip 24 inch',
    'cat-trims',
    'uom-pcs',
    46,
    'sup-trim',
    400,
    1200,
    6
  ),
  material(
    'item-metal-zip',
    'ZIP-METAL-6',
    'Metal fly zip',
    'cat-trims',
    'uom-pcs',
    38,
    'sup-trim',
    600,
    1500,
    6
  ),
  material(
    'item-elastic',
    'ELASTIC-35',
    'Waist elastic 35mm',
    'cat-trims',
    'uom-m',
    18,
    'sup-trim',
    400,
    1500,
    5
  ),
  material(
    'item-cord',
    'CORD-FLAT',
    'Flat drawcord',
    'cat-trims',
    'uom-m',
    14,
    'sup-trim',
    500,
    1500,
    5
  ),
  material(
    'item-label',
    'LABEL-MAIN',
    'Woven main label',
    'cat-trims',
    'uom-pcs',
    5,
    'sup-trim',
    2500,
    8000,
    5,
    500
  ),
  material(
    'item-bag',
    'POLY-BAG',
    'Poly bag',
    'cat-packaging',
    'uom-pcs',
    4,
    'sup-pack',
    2500,
    8000,
    3,
    500
  ),
  material(
    'item-carton',
    'CARTON-24',
    'Carton, 24 pieces',
    'cat-packaging',
    'uom-pcs',
    120,
    'sup-pack',
    100,
    350,
    3
  )
];

const product = (id, code, name, categoryId, salesPrice, retailPrice, barcode) => ({
  id,
  code,
  name,
  categoryId,
  salesPrice,
  retailPrice,
  barcode,
  type: 'FINISHED_GOOD',
  baseUomId: 'uom-pcs',
  attributeSetId: categoryId === 'cat-bags' ? null : 'set-garment',
  purchasePrice: 0,
  tracking: 'BATCH'
});

export const products = [
  product(
    'item-tshirt',
    'TSHIRT-BASIC',
    'Gents crew neck T-shirt',
    'cat-gents-top',
    940,
    1490,
    '8901001001001'
  ),
  product(
    'item-polo',
    'POLO-PIQUE',
    'Gents pique polo',
    'cat-gents-top',
    1320,
    2190,
    '8901001002008'
  ),
  product(
    'item-jeans',
    'JEANS-SLIM',
    'Gents slim jeans',
    'cat-gents-bottom',
    1880,
    3290,
    '8901001004002'
  ),
  product(
    'item-chino',
    'CHINO-REG',
    'Gents chino pants',
    'cat-gents-bottom',
    1590,
    2790,
    '8901001005009'
  ),
  product(
    'item-kurti',
    'KURTI-LAWN',
    'Ladies embroidered kurti',
    'cat-ladies-top',
    1690,
    2890,
    '8901001006006'
  ),
  product(
    'item-palazzo',
    'PALAZZO',
    'Ladies palazzo trousers',
    'cat-ladies-bottom',
    1290,
    2190,
    '8901001007003'
  ),
  product(
    'item-hoodie',
    'HOODIE-ZIP',
    'Unisex zip hoodie',
    'cat-hoodies',
    2090,
    3490,
    '8901001003005'
  ),
  product('item-kids', 'KIDS-JOGGER', 'Kids jogger pants', 'cat-kids', 960, 1590, '8901001008000'),
  product('item-tote', 'TOTE-CANVAS', 'Canvas tote bag', 'cat-bags', 640, 990, '8901001009007')
];
