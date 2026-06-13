import { canonicalizeUrl } from './canonicalizeUrl';

/**
 * djb2 hash — 32-bit, deterministic, browser-safe, Node-safe.
 * No external dependencies. Collision rate negligible at < 100k articles.
 */
function djb2(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (((hash << 5) + hash) + str.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
}

/**
 * Derive a stable, URL-based article ID.
 * Format: article_{base36hash}
 * Deterministic: same URL (after canonicalisation) → same ID, always.
 */
export function deriveArticleId(article) {
  const url = article?.url ?? article?.link ?? '';
  if (url) return `article_${djb2(canonicalizeUrl(url))}`;
  const fallback = `${article?.title ?? ''}__${article?.source?.name ?? ''}`;
  return `article_${djb2(fallback)}`;
}
