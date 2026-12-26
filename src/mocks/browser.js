import { clearState, currentStamp, loadState, saveState } from './db/storage.js';
import { createDatabase } from './db/database.js';
import { createSeededDatabase } from './seed/index.js';
import { createMockServer } from './server.js';

let current;
let stamp;

function save(db) {
  saveState(db.exportState());
  stamp = currentStamp();
}

function start() {
  const state = loadState();
  const db = state ? createDatabase({ state }) : createSeededDatabase();
  if (state) stamp = currentStamp();
  else save(db);
  return { db, handle: createMockServer(db, { onChange: save }) };
}

/** Answers one request from the browser's own copy of the sample data. */
export function handleMockRequest({ actor, ...request }) {
  // Another tab may be working as another person, so read its changes first.
  if (!current || currentStamp() !== stamp) current = start();
  if (actor) current.db.setActor(actor);
  return current.handle(request);
}

/** Throws away every change and builds fresh sample data ending today. */
export function resetMockData() {
  clearState();
  current = undefined;
}
