const KEY = 'factory-erp-demo';
/** Raise this when the seed or record shapes change, so old browsers get fresh data. */
const VERSION = 2;

const available = () => typeof window !== 'undefined' && Boolean(window.localStorage);

export function loadState() {
  if (!available()) return null;
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    return saved?.version === VERSION ? saved.state : null;
  } catch {
    return null;
  }
}

export function saveState(state) {
  if (!available()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ version: VERSION, state }));
  } catch {
    // Storage full or blocked: the demo keeps working in memory for this visit.
  }
}

export function clearState() {
  if (available()) window.localStorage.removeItem(KEY);
}
