// What this reader has already found out, so that no hint is given twice.
const KEY = 'journal_paper_knows';
export const known = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const learn = (what) => { const all = known(); if (!all[what]) { try { localStorage.setItem(KEY, JSON.stringify({ ...all, [what]: true })); } catch { /* private mode */ } } };
export const byHand = () => !!window.matchMedia?.('(pointer: coarse)').matches;
