import { HttpError } from './lib/http-error.js';
import { routes } from './routes/index.js';

const copy = (value) => (value === undefined ? null : JSON.parse(JSON.stringify(value)));

const compiled = routes.map(([method, path, handler]) => {
  const names = [];
  const source = path.replace(/:(\w+)/g, (_match, name) => {
    names.push(name);
    return '([^/]+)';
  });
  return { method, names, handler, pattern: new RegExp(`^${source}$`) };
});

function match(method, path) {
  for (const route of compiled) {
    const found = route.method === method && route.pattern.exec(path);
    if (found) {
      const params = Object.fromEntries(
        route.names.map((name, index) => [name, decodeURIComponent(found[index + 1])])
      );
      return { handler: route.handler, params };
    }
  }
  return null;
}

/** Answers requests from the database. A failed change is rolled back completely. */
export function createMockServer(db, { onChange = () => {} } = {}) {
  return function handle({ method = 'GET', path, query = {}, body = {} }) {
    const verb = method.toUpperCase();
    const route = match(verb, path);
    if (!route) return { status: 404, data: { message: `No mock for ${verb} ${path}` } };

    const writes = verb !== 'GET';
    const before = writes ? copy(db.exportState()) : null;
    try {
      const data = copy(route.handler({ db, params: route.params, query, body: copy(body) ?? {} }));
      if (writes) onChange(db);
      return { status: 200, data };
    } catch (error) {
      if (before) db.importState(before);
      if (error instanceof HttpError)
        return { status: error.status, data: { message: error.message } };
      throw error;
    }
  };
}
