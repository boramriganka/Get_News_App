import { useState, useEffect, useMemo } from 'react';
import allExplainers from '../explainers';
import blogPosts from '../data/blogPosts';
import signalsData from '../data/radar/signals.json';

const signalItems = Array.isArray(signalsData?.items) ? signalsData.items : [];

// Pre-build lightweight search indexes once at module load. Each entry carries
// only the fields the overlay renders, plus a lowercased haystack for matching.
const EXPLAINER_INDEX = allExplainers.map((e) => ({
  type: 'explainer',
  id: e.slug,
  title: e.title,
  excerpt: e.promise ?? '',
  route: `/explained/${e.slug}`,
  // Titles are plain on purpose; the slug keeps the technical name people type.
  haystack: `${e.title} ${e.promise ?? ''} ${e.category ?? ''} ${e.slug.replace(/-/g, ' ')}`.toLowerCase(),
}));

const BLOG_INDEX = blogPosts.map((p) => ({
  type: 'blog',
  id: p.slug,
  title: p.title,
  excerpt: p.excerpt ?? '',
  route: `/blog/${p.slug}`,
  haystack: `${p.title} ${p.excerpt ?? ''} ${(p.tags ?? []).join(' ')}`.toLowerCase(),
}));

// Radar signals: search title + tags only (not rawSnippet/summary) for speed.
const RADAR_INDEX = signalItems.map((s) => ({
  type: 'radar',
  id: s.id,
  title: s.title,
  excerpt: s.sourceName ?? s.source ?? '',
  route: `/studio/post/${s.id}`,
  haystack: `${s.title} ${(s.tags ?? []).join(' ')}`.toLowerCase(),
}));

function filterIndex(index, q, limit) {
  const terms = q.split(/\s+/).filter(Boolean);
  return index
    .filter((item) => terms.every((t) => item.haystack.includes(t)))
    .slice(0, limit);
}

/**
 * Global search across local content (explainers, blog, radar) plus a
 * debounced NewsAPI fetch for live news results.
 * @param {string} query
 */
export function useGlobalSearch(query) {
  const trimmed = (query ?? '').trim().toLowerCase();

  const localResults = useMemo(() => {
    if (trimmed.length < 2) {
      return { explainers: [], blog: [], radar: [] };
    }
    return {
      explainers: filterIndex(EXPLAINER_INDEX, trimmed, 3),
      blog: filterIndex(BLOG_INDEX, trimmed, 3),
      radar: filterIndex(RADAR_INDEX, trimmed, 3),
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
