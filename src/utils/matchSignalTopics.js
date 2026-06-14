import radarConfig from '../radar/config.json';

// Build a flat keyword → topic index once at module load. Keywords in config
// may carry a "cs:" prefix meaning case-sensitive exact-word match (e.g.
// "cs:React" should not match "reaction"); everything else is a lowercase
// substring match.
const TOPIC_INDEX = (radarConfig.topics || []).map((topic) => ({
  id: topic.id,
  label: topic.label,
  weight: topic.weight ?? 0.5,
  plain: (topic.keywords || [])
    .filter((k) => !k.startsWith('cs:'))
    .map((k) => k.toLowerCase()),
  exact: (topic.keywords || [])
    .filter((k) => k.startsWith('cs:'))
    .map((k) => k.slice(3).toLowerCase()),
}));

function hasExactWord(text, word) {
  // Word-boundary match, case-insensitive on already-lowercased text.
  const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
  return re.test(text);
}

/**
 * Match a news article against the Tech Radar's tracked topics. Returns an
 * array of { id, label, weight } for topics whose keywords appear in the
 * article's title or description, sorted by topic weight (most important first).
 *
 * Used to render "In Radar" chips on article cards, bridging the news feed to
 * the radar's scored intelligence.
 */
export function matchSignalTopics(article, limit = 3) {
  if (!article) return [];
  const text = `${article.title ?? ''} ${article.description ?? ''}`.toLowerCase();
  if (!text.trim()) return [];

  const matches = [];
  for (const topic of TOPIC_INDEX) {
    const plainHit = topic.plain.some((kw) => text.includes(kw));
    const exactHit = !plainHit && topic.exact.some((w) => hasExactWord(text, w));
    if (plainHit || exactHit) {
      matches.push({ id: topic.id, label: topic.label, weight: topic.weight });
    }
  }

  return matches.sort((a, b) => b.weight - a.weight).slice(0, limit);
}
