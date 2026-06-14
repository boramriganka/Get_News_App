import { STOPWORDS } from './stopwords';

// Tokenise a title into a Set of meaningful words (lowercased, no stopwords,
// no punctuation, length > 2). Used for Jaccard similarity comparison.
function titleTokenSet(title) {
  const words = (title || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
  return new Set(words);
}

// Jaccard similarity: |A ∩ B| / |A ∪ B|. Returns 0..1.
function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const w of setA) if (setB.has(w)) intersection += 1;
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

const SIMILARITY_THRESHOLD = 0.45;
const MIN_TITLE_WORDS = 5;

/**
 * Cluster articles that cover the same story. Greedy single-pass clustering:
 * each article either joins the first existing cluster it's similar enough to,
 * or starts a new one. Order is preserved (the lead of each cluster keeps the
 * original feed position).
 *
 * Returns an array of cluster objects:
 *   { lead: Article, members: Article[], count: number, sources: string[] }
 *
 * Articles with very short titles (< MIN_TITLE_WORDS meaningful words) are never
 * clustered — too little signal to compare reliably — so they always stand alone.
 */
export function clusterArticles(articles) {
  if (!Array.isArray(articles)) return [];
  const clusters = [];

  for (const article of articles) {
    const tokens = titleTokenSet(article?.title);

    let placed = false;
    if (tokens.size >= MIN_TITLE_WORDS) {
      for (const cluster of clusters) {
        if (cluster.leadTokens.size < MIN_TITLE_WORDS) continue;
        if (jaccard(tokens, cluster.leadTokens) >= SIMILARITY_THRESHOLD) {
          cluster.members.push(article);
          const name = article?.source?.name;
          if (name && !cluster.sources.includes(name)) cluster.sources.push(name);
          placed = true;
          break;
        }
      }
    }

    if (!placed) {
      clusters.push({
        lead: article,
        leadTokens: tokens,
        members: [article],
        sources: article?.source?.name ? [article.source.name] : [],
      });
    }
  }

  return clusters.map((c) => ({
    lead: c.lead,
    members: c.members,
    count: c.members.length,
    sources: c.sources,
  }));
}

/**
 * Collapse a feed into deduplicated lead articles. Each lead carries a
 * `_cluster` field describing the other coverage so the card can show a
 * "+N more sources" affordance.
 */
export function deduplicateArticles(articles) {
  return clusterArticles(articles).map((cluster) => {
    if (cluster.count <= 1) return cluster.lead;
    return {
      ...cluster.lead,
      _cluster: {
        count: cluster.count,
        sources: cluster.sources,
        members: cluster.members,
      },
    };
  });
}
