/** Error shaped like a backend response: `{ message }` with an HTTP status. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export const notFound = (what = 'Record') => new HttpError(404, `${what} not found`);
export const conflict = (message) => new HttpError(409, message);
export const invalid = (message) => new HttpError(400, message);
