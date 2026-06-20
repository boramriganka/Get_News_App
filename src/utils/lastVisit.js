// "Since your last visit" anchor (PRD §9.6). Stores the timestamp of the
// current visit in localStorage and exposes the *previous* visit timestamp so
// the homepage and Library can show what changed since the reader was last here.
//
// The previous value is cached on first access and frozen for the page session,
// so it survives markVisitNow() overwriting storage — regardless of call order.

const KEY = 'journal_last_visit';

let cachedPrevious; // undefined until primed

export function getPreviousVisit() {
  if (cachedPrevious !== undefined) return cachedPrevious;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    cachedPrevious = raw ? new Date(raw).getTime() : null;
    if (Number.isNaN(cachedPrevious)) cachedPrevious = null;
  } catch {
    cachedPrevious = null;
  }
  return cachedPrevious;
}

export function markVisitNow() {
  if (typeof window === 'undefined') return;
  // Prime the previous-visit cache before overwriting storage.
  getPreviousVisit();
  try {
    window.localStorage.setItem(KEY, new Date().toISOString());
  } catch {
    /* storage unavailable — ignore */
  }
}
