import { deriveArticleId } from '../utils/articleId';
import { keepPaper, lastPaper } from '../utils/newsCache';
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

// Fetches all categories concurrently, merges, dedupes, assigns stable _id, and
// shuffles once so no single source dominates the top of the feed. Resolves to
// the aggregated article array (also dispatched into the CustomSearch slice).
export const fetchAggregatedNews = () => async (dispatch) => {
  const last = lastPaper();
  if (last?.fresh) {
    const again = shuffle(last.articles);
    dispatch({ type: 'FETCH_CUSTOM_NEWS', payload: again });
    return again;
  }
  const requests = CATEGORIES.map((category) =>
    fetch(`/api/news?endpoint=top-headlines&country=us&category=${category}&pageSize=100`)
      .then((res) => res.json())
      .then((data) => (data.status === 'ok' && Array.isArray(data.articles)
        ? data.articles.map((a, rank) => ({ ...a, category, rank })) // where the feed placed it
        : []))
      .catch(() => [])
  );

  const batches = await Promise.all(requests);
  const merged = dedupeByUrl(batches.flat())
    .filter((a) => a && a.title && a.title !== '[Removed]' && a.url)
    .map((a) => ({ ...a, _id: deriveArticleId(a) }));

  if (merged.length >= 30) keepPaper(merged);
  const shuffled = shuffle(merged.length ? merged : last?.articles || []);
  dispatch({ type: 'FETCH_CUSTOM_NEWS', payload: shuffled });
  return shuffled;
};
