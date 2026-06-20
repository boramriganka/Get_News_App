import { useEffect } from 'react';

// Sets <title>, <meta name="description">, <link rel="canonical">, and optional
// JSON-LD structured data in the document head for client-side navigation.
// Used on all indexable pages.
export function usePageMeta({ title, description, canonical, structuredData } = {}) {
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

    // Inject JSON-LD script tags (PRD §10.5)
    const injected = [];
    if (structuredData && structuredData.length > 0) {
      structuredData.forEach((schema) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(schema);
        script.dataset.pageMetaLd = 'true';
        document.head.appendChild(script);
        injected.push(script);
      });
    }

    return () => {
      document.title = prev.title;
      if (descEl && prev.desc !== null) descEl.content = prev.desc;
      if (canonEl && prev.canonical !== null) canonEl.href = prev.canonical;
      injected.forEach((s) => s.parentNode?.removeChild(s));
    };
  }, [title, description, canonical, structuredData]);
}
