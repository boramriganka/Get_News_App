// The last paper this device got. The feed answers only so many questions a day, so a paper that
// is fresh enough is not asked for again, and an old one is better than none.
const KEY = 'journal_last_paper';
const FRESH = 60 * 60 * 1000;

export const keepPaper = (articles, now = Date.now()) => {
  const small = articles.map(({ _id, url, title, description, content, author, source, category, rank, publishedAt, urlToImage }) => ({ _id, url, title, description, content, author, source, category, rank, publishedAt, urlToImage }));
  try { localStorage.setItem(KEY, JSON.stringify({ at: now, articles: small })); } catch { /* full, or private mode */ }
};

export const lastPaper = (now = Date.now()) => {
  try {
    const { at, articles } = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(articles) && articles.length ? { articles, fresh: now - at < FRESH && now >= at } : null;
  } catch { return null; }
};
