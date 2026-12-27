import { createDatabase } from '../db/database.js';
import { addDays, dayOf } from '../lib/dates.js';
import { receiveStock } from '../domain/stock.js';
import * as catalog from './catalog.js';
import * as organisation from './organisation.js';
import * as partners from './partners.js';
import * as recipes from './recipes.js';
import { setupTables } from './setup.js';
import { addHandovers } from './handovers.js';
import { addPaperwork } from './paperwork.js';
import { simulateHistory } from './simulation.js';

function insertAll(db, tables) {
  for (const [name, rows] of Object.entries(tables)) {
    for (const row of rows) db.insert(name, { isActive: true, ...structuredClone(row) });
  }
}

export function createSeededDatabase({ now = () => new Date(), history = true } = {}) {
  const db = createDatabase({ clock: now });
  db.setNotifying(false);
  if (history) {
    const start = new Date(`${addDays(dayOf(now()), -181)}T09:00:00`);
    db.setClock(() => new Date(start));
  }

  const { materials, products, ...catalogTables } = catalog;
  insertAll(db, {
    ...organisation,
    ...partners,
    ...catalogTables,
    items: [...products, ...materials],
    ...recipes,
    ...setupTables
  });
  for (const item of materials) {
    receiveStock(db, {
      itemId: item.id,
      storeId: 'store-raw',
      quantity: item.reorderLevel + item.reorderQty,
      movementType: 'OPENING',
      supplierId: item.supplierId
    });
  }

  if (history) {
    simulateHistory(db, now());
    addPaperwork(db);
  }
  db.setClock(now);
  db.setNotifying(true);
  if (history) addHandovers(db);
  db.setActor('Demo user');
  return db;
}
