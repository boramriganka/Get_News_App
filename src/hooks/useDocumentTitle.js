import { useEffect } from 'react';
import site from '../config/site.json';
import { HOME_COPY } from '../explainers/homeCopy';

// Must match the <title> scripts/prerender.mjs writes: a crawler that runs
// JavaScript should see the same title as one that does not.
export const pageTitle = (title) =>
  (title ? `${title} · ${site.name}` : `${site.name}: ${HOME_COPY.title}`);

export const useDocumentTitle = (title) => {
  useEffect(() => { document.title = pageTitle(title); }, [title]);
};

export default useDocumentTitle;
