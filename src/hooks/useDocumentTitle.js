import { useEffect } from 'react';

export const useDocumentTitle = (title) => {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} | Journal` : 'Journal';
    return () => { document.title = prev; };
  }, [title]);
};

export default useDocumentTitle;
