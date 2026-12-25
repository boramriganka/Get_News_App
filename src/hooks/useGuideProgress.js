import { useCallback, useState } from 'react';

const KEY = 'journal_guides';
const EMPTY = { read: [], answers: {} };

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};

export const guideProgress = (slug) => ({ ...EMPTY, ...load()[slug] });

// Which chapters are done and what the reader guessed, kept on this device only.
export const useGuideProgress = (slug) => {
  const [state, setState] = useState(() => guideProgress(slug));

  const save = useCallback((change) => {
    setState((old) => {
      const next = { ...old, ...change(old) };
      try { localStorage.setItem(KEY, JSON.stringify({ ...load(), [slug]: next })); } catch { /* private mode */ }
      return next;
    });
  }, [slug]);

  const answer = useCallback((id, choice) => save((s) => ({ answers: { ...s.answers, [id]: choice } })), [save]);
  const toggleRead = useCallback((id) => save((s) => ({
    read: s.read.includes(id) ? s.read.filter((x) => x !== id) : [...s.read, id],
  })), [save]);
  const reset = useCallback(() => save(() => EMPTY), [save]);

  return { ...state, answer, toggleRead, reset };
};
