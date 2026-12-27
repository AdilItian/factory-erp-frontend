import { ADDRESS_LISTS, PARTY_LISTS, TERMS_LISTS } from './lists/business-lists.js';
import { PRODUCT_LISTS } from './lists/product-lists.js';
import { STYLE_LISTS } from './lists/style-lists.js';

/**
 * Every simple setup list, described as data. The page, form, checks, filters and mock routes
 * all come from here. `hint` is the link shown beside a name in drop-downs, which also lets two
 * rows share a name when that link differs. `unique` names the fields that may not repeat together.
 * Uses relative imports, because the mock server reads it in plain Node too.
 */
export const SETUP_LISTS = [
  ...PRODUCT_LISTS,
  ...ADDRESS_LISTS,
  ...PARTY_LISTS,
  ...TERMS_LISTS,
  ...STYLE_LISTS
].map((list) => ({ hasName: true, ...list }));

const BY_KEY = new Map(SETUP_LISTS.map((list) => [list.key, list]));

export const findSetupList = (key) => BY_KEY.get(key);
