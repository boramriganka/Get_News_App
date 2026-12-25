import { useState, useEffect, useMemo } from 'react';
import { searchPieces } from '../explainers/discover';
import blogPosts from '../data/blogPosts';

const BLOG_INDEX = blogPosts.map((p) => ({
  type: 'blog',
  id: p.slug,
  title: p.title,
  excerpt: p.excerpt ?? '',
  route: `/blog/${p.slug}`,
  haystack: `${p.title} ${p.excerpt ?? ''} ${(p.tags ?? []).join(' ')}`.toLowerCase(),
}));

function filterIndex(index, q, limit) {
  const terms = q.split(/\s+/).filter(Boolean);
  return index
    .filter((item) => terms.every((t) => item.haystack.includes(t)))
    .slice(0, limit);
}

/**
 * Global search across local content (explainers, their chapters, blog) plus a
 * debounced NewsAPI fetch for live news results.
 * @param {string} query
 */
export function useGlobalSearch(query) {
  const trimmed = (query ?? '').trim().toLowerCase();

  const localResults = useMemo(() => {
    if (trimmed.length < 2) {
      return { explainers: [], blog: [] };
    }
    return {
      explainers: searchPieces(trimmed, 8),
      blog: filterIndex(BLOG_INDEX, trimmed, 3),
    };
  }, [trimmed]);

  const [newsResults, setNewsResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (trimmed.length < 2) {
      setNewsResults([]);
      setIsLoading(false);
      return undefined;
    }
    let cancelled = false;
    setIsLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/news?endpoint=everything&q=${encodeURIComponent(trimmed)}&pageSize=5`)
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          if (data.status === 'ok' && Array.isArray(data.articles)) {
            setNewsResults(
              data.articles.slice(0, 3).map((a) => ({
                type: 'news',
                id: a.url,
                title: a.title,
                excerpt: a.source?.name ?? '',
                article: a,
              }))
            );
          } else {
            setNewsResults([]);
          }
          setIsLoading(false);
        })
        .catch(() => {
          if (!cancelled) {
            setNewsResults([]);
            setIsLoading(false);
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed]);

  return { localResults, newsResults, isLoading };
}
