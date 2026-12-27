const KEY = 'factory-erp-demo';
/** Raise this when the seed or record shapes change, so old browsers get fresh data. */
const VERSION = 4;
/** Changes on every save, so other tabs know their copy is old. */
const STAMP_KEY = 'factory-erp-demo-stamp';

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
    window.localStorage.setItem(STAMP_KEY, `${Date.now()}-${Math.random()}`);
  } catch {
    // Storage full or blocked: the demo keeps working in memory for this visit.
  }
}

export function clearState() {
  if (!available()) return;
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(STAMP_KEY);
}

export const currentStamp = () => (available() ? window.localStorage.getItem(STAMP_KEY) : null);

/** Calls back when another tab saves. Returns the function that stops it. */
export function onOtherTabSave(callback) {
  const listen = (event) => {
    if (event.key === STAMP_KEY) callback();
  };
  window.addEventListener('storage', listen);
  return () => window.removeEventListener('storage', listen);
}
