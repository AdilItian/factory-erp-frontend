import { createSeededDatabase } from '../seed/index.js';
import { createMockServer } from '../server.js';

export function startServer({ now = '2026-12-25T10:00:00', history = false } = {}) {
  const db = createSeededDatabase({ now: () => new Date(now), history });
  const handle = createMockServer(db);
  const call = (method) => (path, body, query) => {
    const res = handle({ method, path, body, query });
    if (res.status !== 200)
      throw Object.assign(new Error(res.data.message), { status: res.status });
    return res.data;
  };
  return {
    db,
    handle,
    get: (path, query) => call('GET')(path, undefined, query),
    post: call('POST'),
    patch: call('PATCH'),
    remove: call('DELETE')
  };
}
