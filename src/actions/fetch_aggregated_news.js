import { deriveArticleId } from '../utils/articleId';
import { shuffle } from '../utils/shuffle';

// Every NewsAPI top-headlines category, plus the uncategorised general feed.
// Fetching them in parallel and merging gives a broad, all-sources feed instead
// of the single small batch the page used to show on first visit.
const CATEGORIES = [
  'general', 'business', 'technology', 'entertainment', 'sports', 'science', 'health',
];

function dedupeByUrl(articles) {
  const seen = new Set();
  const out = [];
  for (const a of articles) {
    const key = a.url || a.title;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out;
}

const fetchWithTimeout = (url, ms = 5000) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
};

function normalise(articles, category) {
  return dedupeByUrl(articles)
    .filter((a) => a && a.title && a.title !== '[Removed]' && a.url)
    .map((a) => ({ ...a, category, _id: deriveArticleId(a) }));
}

// Fetches all categories concurrently. Dispatches partial results as each
// category resolves so the feed appears progressively. Final dispatch sends the
// full merged + shuffled set. Resolves to the final article array.
export const fetchAggregatedNews = () => async (dispatch) => {
  const accumulated = [];

  const requests = CATEGORIES.map((category) =>
    fetchWithTimeout(`/api/news?endpoint=top-headlines&country=us&category=${category}&pageSize=100`)
      .then((res) => res.json())
      .then((data) => (data.status === 'ok' && Array.isArray(data.articles)
        ? data.articles.map((a) => ({ ...a, category }))
        : []))
      .catch(() => [])
      .then((batch) => {
        const normed = normalise(batch, category);
        accumulated.push(...normed);
        // Progressive dispatch: show what we have so far (deduped)
        if (accumulated.length > 0) {
          dispatch({ type: 'FETCH_CUSTOM_NEWS', payload: dedupeByUrl(accumulated) });
        }
        return normed;
      })
  );

  await Promise.all(requests);

  // Final authoritative dispatch: full merged + shuffled set
  const final = shuffle(dedupeByUrl(accumulated));
  dispatch({ type: 'FETCH_CUSTOM_NEWS', payload: final });
  return final;
};
