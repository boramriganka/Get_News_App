import { useEffect } from 'react';

// Sets <title>, <meta name="description">, and <link rel="canonical">
// in the document head for client-side navigation. Used on all indexable pages.
export function usePageMeta({ title, description, canonical } = {}) {
  useEffect(() => {
    const prev = {
      title: document.title,
      desc: document.querySelector('meta[name="description"]')?.content ?? null,
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
    };

    if (title) document.title = title;

    let descEl = document.querySelector('meta[name="description"]');
    if (description) {
      if (!descEl) {
        descEl = document.createElement('meta');
        descEl.name = 'description';
        document.head.appendChild(descEl);
      }
      descEl.content = description;
    }

    let canonEl = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      if (!canonEl) {
        canonEl = document.createElement('link');
        canonEl.rel = 'canonical';
        document.head.appendChild(canonEl);
      }
      canonEl.href = canonical;
    }

    return () => {
      document.title = prev.title;
      if (descEl && prev.desc !== null) descEl.content = prev.desc;
      if (canonEl && prev.canonical !== null) canonEl.href = prev.canonical;
    };
  }, [title, description, canonical]);
}
