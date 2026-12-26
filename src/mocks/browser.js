import { clearState, loadState, saveState } from './db/storage.js';
import { createDatabase } from './db/database.js';
import { createSeededDatabase } from './seed/index.js';
import { createMockServer } from './server.js';

let current;

function start() {
  const state = loadState();
  const db = state ? createDatabase({ state }) : createSeededDatabase();
  if (!state) saveState(db.exportState());
  return { db, handle: createMockServer(db, { onChange: () => saveState(db.exportState()) }) };
}

/** Answers one request from the browser's own copy of the sample data. */
export function handleMockRequest({ actor, ...request }) {
  current ??= start();
  if (actor) current.db.setActor(actor);
  return current.handle(request);
}

/** Throws away every change and builds fresh sample data ending today. */
export function resetMockData() {
  clearState();
  current = undefined;
}
