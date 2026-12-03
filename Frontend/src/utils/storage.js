const PREFIX = 'careeros_v1_';

/**
 * Safely reads and parses JSON from localStorage.
 * Note: Never store passwords or sensitive credentials here.
 */
export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(`${PREFIX}${key}`);
  } catch {
    // Ignore errors
  }
}
