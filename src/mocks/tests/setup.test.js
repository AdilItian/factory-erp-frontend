import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SETUP_LISTS } from '../../features/setup/constants/setup-lists.js';
import { SETUP_ENTRIES } from '../../features/setup/constants/setup-menu.js';
import { startServer } from './helpers.js';

/** The Files tab of the old system, group by group. */
const OLD_SYSTEM = {
  'Product group': 'Hierarchy, Parent Item, Item Code, Print Labels, Print Serials',
  'Product attributes': `Brands, Colors, Design, Season, Sizes, Sub Brands, Item Class, Cost Center,
    Unit of Measurement, Bin(s), Departments, UoM Conversion, Fit, Size Set, Size Set Map`,
  Address: 'City Code, Area, State, Country, Carrier Code',
  'Subsidiary maintenance': `Customer Code, Vendor Code, Employee Code, Subsidiary Code,
    Subsidiary Group, Designation`,
  Reports: 'Item Code',
  Maintenance: 'Currency Code, Tax, Credit Terms, Payment Term, Delivery Method',
  'Other attributes': `Style, Dimension, Sleeves, Material, Content, Fabric Count, Fabric Weave,
    Fabric Finish, Item Group, Collar, Cuff Style, Manufacture, Garment Style`
};

const refuses = (action, message) => assert.throws(action, { message });

test('every entry of the old Files tab has a place in setup', () => {
  const wanted = Object.entries(OLD_SYSTEM).flatMap(([group, names]) =>
    names.split(/,\s+/).map((name) => `${group}: ${name}`)
  );
  const present = new Set(SETUP_ENTRIES.map((entry) => `${entry.group}: ${entry.was}`));
  assert.equal(wanted.length, 50);
  assert.deepEqual(
    wanted.filter((entry) => !present.has(entry)),
    []
  );
});

test('every list opens with sample rows that pass its own checks', () => {
  const api = startServer();
  for (const list of SETUP_LISTS) {
    const { items } = api.get(`/setup/lists/${list.key}`, {});
    assert.ok(items.length > 0, `${list.key} has rows`);
    for (const row of items) {
      const same = Object.fromEntries(list.fields.map(({ name }) => [name, row[name] ?? null]));
      const saved = api.patch(`/setup/lists/${list.key}/${row.id}`, same);
      assert.deepEqual(
        { ...saved, updatedAt: row.updatedAt },
        { ...row, ...same, updatedAt: row.updatedAt }
      );
    }
  }
});

test('a new row gets a code, and a name or code is not used twice', () => {
  const api = startServer();
  const brand = api.post('/setup/lists/brands', { name: 'City Wear', code: null });
  assert.equal(brand.code, 'CITY-WEAR');
  assert.equal(brand.isActive, true);
  refuses(
    () => api.post('/setup/lists/brands', { name: 'city wear' }),
    'There is already a brand called city wear'
  );
  refuses(
    () => api.post('/setup/lists/brands', { name: 'Other', code: 'rang' }),
    'Code RANG is already used'
  );
  refuses(() => api.post('/setup/lists/brands', { name: ' ' }), 'Name is needed');
});

test('two cities may each have an area with the same name', () => {
  const api = startServer();
  const area = (cityId) => api.post('/setup/lists/areas', { name: 'Model Town', cityId });
  assert.equal(area('city-lhr').code, 'MODEL-TOWN');
  assert.equal(area('city-fsd').code, 'MODEL-TOWN-2');
  refuses(() => area('city-fsd'), 'There is already an area called Model Town');
});

test('a record in use cannot be deleted, and an unused one can', () => {
  const api = startServer();
  refuses(
    () => api.remove('/setup/lists/countries/country-pk'),
    'This country is in use, so it cannot be deleted. Mark it inactive instead.'
  );
  assert.throws(() => api.remove('/departments/dep-prod'), /in use/);
  api.remove('/setup/lists/fits/fit-1');
  assert.equal(api.get('/setup/lists/fits', {}).items.length, 3);
});

test('numbers and dates are checked', () => {
  const api = startServer();
  const tax = (rate) =>
    api.post('/setup/lists/taxes', { name: `Tax ${rate}`, rate, appliesTo: 'BOTH' });
  assert.equal(tax('17').rate, 17);
  refuses(() => tax('120'), 'Rate cannot be more than 100%');
  refuses(
    () =>
      api.post('/setup/lists/seasons', {
        name: 'Backwards',
        startsOn: '2027-05-01',
        endsOn: '2027-04-01'
      }),
    'Ends cannot be before the start'
  );
});

test('PKR stays the currency everything is counted in', () => {
  const api = startServer();
  assert.throws(() => api.patch('/setup/lists/currencies/cur-pkr', { rate: 2 }), /worth of 1/);
  assert.throws(() => api.patch('/setup/lists/currencies/cur-pkr', { isActive: false }), /active/);
  assert.throws(() => api.remove('/setup/lists/currencies/cur-pkr'), /cannot be deleted/);
});

test('an item belongs to one parent, and a category has one size set for a brand', () => {
  const api = startServer();
  refuses(
    () => api.post('/setup/lists/parent-items', { name: 'Again', itemIds: ['item-polo'] }),
    'Gents pique polo is already in Gents everyday tops'
  );
  refuses(
    () =>
      api.post('/setup/lists/size-set-map', {
        categoryId: 'cat-hoodies',
        brandId: null,
        sizeSetId: 'set-core'
      }),
    'There is already a size set rule for this choice'
  );
});

test('sizes and colours are the same in setup and on items', () => {
  const api = startServer();
  const sizes = () => api.get('/attributes/attr-size').options.map((option) => option.label);
  api.post('/setup/lists/sizes', { name: '3XL', sortOrder: 7 });
  assert.equal(sizes().at(-1), '3XL');

  api.post('/attributes/attr-colour/options', { code: 'SKY', label: 'Sky blue' });
  const sky = api.get('/setup/lists/colours', { search: 'sky' }).items[0];
  assert.equal(sky.name, 'Sky blue');
  api.remove(`/attributes/attr-colour/options/${sky.id}`);
  assert.equal(api.get('/setup/lists/colours', { search: 'sky' }).items.length, 0);
  assert.throws(() => api.remove('/attributes/attr-size/options/size-3'), /in use/);
});

test('inactive rows are kept but no longer offered', () => {
  const api = startServer();
  api.patch('/setup/lists/brands/brand-champs', { isActive: false });
  const { brands, cities } = api.get('/setup/options', { tables: 'brands,cities' });
  assert.deepEqual(
    brands.map((brand) => brand.name),
    ['Rang', 'Urban Basics']
  );
  assert.equal(cities.find((city) => city.name === 'Karachi').hint, 'Sindh');
});

test('serial numbers carry on where the last run stopped', () => {
  const api = startServer();
  const run = (itemId, quantity) => api.post('/setup/serial-runs', { itemId, quantity });
  assert.deepEqual([run('item-polo', 5).from, run('item-polo', 3).from], [1, 6]);
  assert.equal(run('item-tshirt', 2).from, 1);
  assert.throws(() => run('item-polo', 0), /whole number/);
});
