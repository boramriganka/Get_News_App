// The last few pieces opened on this device, newest first.
const KEY = 'journal_recent';

export const readRecent = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
};

export const rememberPiece = (slug) => {
  try { localStorage.setItem(KEY, JSON.stringify([slug, ...readRecent().filter((s) => s !== slug)].slice(0, 8))); } catch { /* private mode */ }
};
