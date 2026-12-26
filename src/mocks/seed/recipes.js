const PACK = [
  ['item-label', 1, 1],
  ['item-bag', 1, 1],
  ['item-carton', 0.042, 0]
];

/** Every product follows its own route. Jeans are washed, kurtis are embroidered. */
const RECIPES = [
  {
    key: 'tshirt',
    name: 'Gents crew neck T-shirt',
    lines: [['item-fabric', 0.26, 4], ['item-rib', 0.02, 4], ['item-thread', 0.03, 3], ...PACK],
    route: ['cut', 'sew', 'fin', 'qc', 'pack']
  },
  {
    key: 'polo',
    name: 'Gents pique polo',
    lines: [
      ['item-pique', 0.34, 4],
      ['item-rib', 0.03, 4],
      ['item-button', 3, 2],
      ['item-thread', 0.04, 3],
      ...PACK
    ],
    route: ['cut', 'sew', 'fin', 'qc', 'pack']
  },
  {
    key: 'jeans',
    name: 'Gents slim jeans',
    lines: [
      ['item-denim', 1.25, 3],
      ['item-metal-zip', 1, 1],
      ['item-button', 1, 2],
      ['item-thread', 0.07, 3],
      ...PACK
    ],
    route: ['cut', 'sew', 'wash', 'fin', 'qc', 'pack']
  },
  {
    key: 'chino',
    name: 'Gents chino pants',
    lines: [
      ['item-twill', 1.3, 3],
      ['item-metal-zip', 1, 1],
      ['item-button', 2, 2],
      ['item-thread', 0.06, 3],
      ...PACK
    ],
    route: ['cut', 'sew', 'wash', 'fin', 'qc', 'pack']
  },
  {
    key: 'kurti',
    name: 'Ladies embroidered kurti',
    lines: [['item-lawn', 2.1, 5], ['item-button', 4, 2], ['item-thread', 0.09, 5], ...PACK],
    route: ['cut', 'emb', 'sew', 'fin', 'qc', 'pack']
  },
  {
    key: 'palazzo',
    name: 'Ladies palazzo trousers',
    lines: [['item-lawn', 2, 4], ['item-elastic', 0.8, 2], ['item-thread', 0.04, 3], ...PACK],
    route: ['cut', 'sew', 'fin', 'qc', 'pack']
  },
  {
    key: 'hoodie',
    name: 'Unisex zip hoodie',
    lines: [
      ['item-fleece', 0.68, 4],
      ['item-rib', 0.07, 4],
      ['item-zip', 1, 1],
      ['item-cord', 1.4, 2],
      ['item-thread', 0.07, 3],
      ...PACK
    ],
    route: ['cut', 'sew', 'fin', 'qc', 'pack']
  },
  {
    key: 'kids',
    name: 'Kids jogger pants',
    lines: [
      ['item-fleece', 0.29, 5],
      ['item-elastic', 0.55, 2],
      ['item-cord', 0.9, 2],
      ['item-thread', 0.03, 3],
      ...PACK
    ],
    route: ['cut', 'sew', 'fin', 'qc', 'pack']
  },
  {
    key: 'tote',
    name: 'Canvas tote bag',
    lines: [
      ['item-canvas', 0.75, 3],
      ['item-thread', 0.02, 3],
      ['item-label', 1, 1],
      ['item-carton', 0.02, 0]
    ],
    route: ['cut', 'sew', 'qc', 'pack']
  }
];

const toLines = (key, lines) =>
  lines.map(([itemId, quantity, scrapPercent], index) => ({
    id: `bl-${key}-${index + 1}`,
    itemId,
    quantity,
    scrapPercent,
    workCenterId: ''
  }));

const toRouting = (route) => route.map((code) => ({ workCenterId: `wc-${code}` }));

export const boms = RECIPES.map(({ key, name, lines, route }) => ({
  id: `bom-${key}`,
  code: `BOM-${key.toUpperCase()}`,
  name: `${name} recipe`,
  version: '1',
  outputQty: 1,
  itemId: `item-${key}`,
  lines: toLines(key, lines),
  routing: toRouting(route)
}));

export const bomTemplates = [
  {
    id: 'tpl-knit-top',
    code: 'TPL-KNIT-TOP',
    name: 'Knit top starter',
    baseQty: 1,
    notes: 'T-shirts and polos',
    itemId: 'item-tshirt',
    lines: toLines('tpl-top', RECIPES[0].lines)
  },
  {
    id: 'tpl-bottom',
    code: 'TPL-BOTTOM',
    name: 'Woven bottom starter',
    baseQty: 1,
    notes: 'Jeans, chinos and trousers',
    itemId: 'item-chino',
    lines: toLines('tpl-bottom', RECIPES[3].lines)
  }
];
