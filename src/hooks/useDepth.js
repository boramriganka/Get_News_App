import { useCallback, useState } from 'react';
import { DEPTHS, DEPTH_STORAGE_KEY } from '../explainers/depths';

const read = () => {
  try {
    const saved = localStorage.getItem(DEPTH_STORAGE_KEY);
    return DEPTHS.some((d) => d.id === saved) ? saved : 'simple';
  } catch {
    return 'simple';
  }
};

// The reader's depth, remembered between pages: pick it once on the homepage
// and every explainer opens that way.
export const useDepth = () => {
  const [depth, setState] = useState(read);
  const setDepth = useCallback((next) => {
    setState(next);
    try { localStorage.setItem(DEPTH_STORAGE_KEY, next); } catch { /* private mode */ }
  }, []);
  return [depth, setDepth];
};

export default useDepth;
