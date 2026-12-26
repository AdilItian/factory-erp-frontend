import { notFound } from '../lib/http-error.js';

/**
 * Minimal relational store. Rows keep only ids of related rows; routes hydrate on read,
 * so a renamed product or supplier is correct everywhere at once.
 */
export function createDatabase({ clock = () => new Date(), state } = {}) {
  const collections = new Map();
  let counters = {};
  let now = clock;
  let actor = 'Demo user';
  let notifying = true;

  function table(name) {
    if (!collections.has(name)) collections.set(name, new Map());
    return collections.get(name);
  }

  const db = {
    now: () => now(),
    timestamp: () => now().toISOString(),
    setClock(next) {
      now = next;
    },
    actor: () => actor,
    setActor(name) {
      actor = name;
    },
    /** Off while history is being built, so nobody starts with six months of messages. */
    isNotifying: () => notifying,
    setNotifying(value) {
      notifying = value;
    },

    /** Oldest first. */
    all: (name) => [...table(name).values()],
    find: (name, id) => (id ? (table(name).get(String(id)) ?? null) : null),
    get(name, id, label) {
      const row = db.find(name, id);
      if (!row) throw notFound(label);
      return row;
    },
    where: (name, test) => db.all(name).filter(test),

    insert(name, values) {
      const at = db.timestamp();
      const row = {
        id: values.id ?? db.nextId(name),
        createdAt: at,
        updatedAt: at,
        ...values
      };
      row.id = String(row.id);
      table(name).set(row.id, row);
      return row;
    },
    update(name, id, changes) {
      const row = db.get(name, id);
      Object.assign(row, changes, { id: row.id, updatedAt: db.timestamp() });
      return row;
    },
    remove(name, id) {
      const row = db.get(name, id);
      table(name).delete(String(id));
      return row;
    },

    nextId(name) {
      const key = `id:${name}`;
      counters[key] = (counters[key] ?? 0) + 1;
      return `${name}-${counters[key]}`;
    },
    /** Human-readable document number, e.g. SO-2026-0012. */
    nextCode(prefix) {
      const key = `${prefix}-${now().getFullYear()}`;
      counters[key] = (counters[key] ?? 0) + 1;
      return `${key}-${String(counters[key]).padStart(4, '0')}`;
    },

    exportState: () => ({
      counters,
      collections: Object.fromEntries(
        [...collections].map(([name, rows]) => [name, [...rows.values()]])
      )
    }),
    importState(saved) {
      counters = saved.counters ?? {};
      collections.clear();
      for (const [name, rows] of Object.entries(saved.collections ?? {})) {
        collections.set(name, new Map(rows.map((row) => [String(row.id), row])));
      }
    }
  };

  if (state) db.importState(state);
  return db;
}
