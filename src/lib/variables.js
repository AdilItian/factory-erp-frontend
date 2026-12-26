const DEFAULT_API = 'https://factory-erp-backend.vercel.app';

const variables = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API,
  /** `mock` serves sample data from the browser, `live` calls the backend. */
  DATA_SOURCE: process.env.NEXT_PUBLIC_DATA_SOURCE === 'live' ? 'live' : 'mock',
  /** URL roots that already use the backend while the rest stays on mock. */
  LIVE_MODULES: (process.env.NEXT_PUBLIC_LIVE_MODULES ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
};

export const isDemoMode = variables.DATA_SOURCE === 'mock';

export default variables;
