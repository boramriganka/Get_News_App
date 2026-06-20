// SSR-safe localStorage read. Returns `fallback` when localStorage is absent
// (server render) or the value is missing/corrupt. Used by slices that read at
// module-load time, which runs during SSR.
export function safeGetJSON(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function makeDebounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function safeClone(value) {
  try {
    return structuredClone(value);
  } catch {
    return JSON.parse(JSON.stringify(value));
  }
}

/**
 * Creates a versioned localStorage accessor for a Redux slice.
 *
 * @param {object} config
 * @param {string}   config.key        - localStorage key
 * @param {number}   config.version    - schema version integer (bump on breaking change)
 * @param {*}        config.fallback   - default state if key absent or corrupt
 * @param {function} [config.migrate]  - (storedEnvelope) => newData on version mismatch
 * @param {number}   [config.maxItems] - if data is an array, trim to this length on save
 * @param {number}   [config.debounceMs] - write debounce in ms (default 300)
 */
export function createVersionedStorage({
  key,
  version,
  fallback,
  migrate,
  maxItems,
  debounceMs = 300,
}) {
  function load() {
    // No localStorage during SSR — return the default silently.
    if (typeof localStorage === 'undefined') return safeClone(fallback);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return safeClone(fallback);
      const envelope = JSON.parse(raw);
      if (!envelope || typeof envelope !== 'object') return safeClone(fallback);
      if (envelope._version === version) return envelope.data ?? safeClone(fallback);
      if (typeof migrate === 'function') {
        const migrated = migrate(envelope);
        return migrated ?? safeClone(fallback);
      }
      console.warn(`[journal] ${key}: unknown version ${envelope._version}. Resetting.`);
      localStorage.removeItem(key);
      return safeClone(fallback);
    } catch (err) {
      console.warn(`[journal] ${key}: parse error — ${err.message}. Using default.`);
      return safeClone(fallback);
    }
  }

  function rawWrite(data) {
    const toSave = Array.isArray(data) && maxItems ? data.slice(0, maxItems) : data;
    try {
      localStorage.setItem(key, JSON.stringify({ _version: version, data: toSave }));
    } catch (err) {
      if (err.name === 'QuotaExceededError') {
        window.dispatchEvent(
          new CustomEvent('journal:storage-quota-exceeded', { detail: { key } })
        );
      } else {
        console.warn(`[journal] ${key}: write error — ${err.message}`);
        window.dispatchEvent(
          new CustomEvent('journal:storage-error', { detail: { key, message: err.message } })
        );
      }
    }
  }

  const save = makeDebounce(rawWrite, debounceMs);

  function reset() {
    localStorage.removeItem(key);
  }

  return { load, save, rawWrite, reset };
}
