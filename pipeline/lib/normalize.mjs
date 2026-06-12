// Normalization: every fetched item becomes one common signal schema —
// id, title, source, url, author, publishedAt, summary, tags, rawSnippet,
// importanceScore, noveltyScore, sourceCredibility, clusterId, status.

import { canonicalUrl, collapseWhitespace, nowIso, sha1, stripHtml, truncateAtWord } from './util.mjs';

const keywordRegexCache = new Map();

// Non-alphanumeric boundaries (rather than \b) so keywords like "next.js"
// match, while short keywords like "rag" don't match inside "storage".
// An optional plural suffix lets "agent" match "agents". A "cs:" prefix
// makes a keyword case-sensitive — "cs:React" matches React but not the
// ReAct paper.
function keywordRegex(keyword) {
  let re = keywordRegexCache.get(keyword);
  if (!re) {
    const caseSensitive = keyword.startsWith('cs:');
    const body = (caseSensitive ? keyword.slice(3) : keyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    re = new RegExp(`(^|[^a-zA-Z0-9])${body}(s|es)?([^a-zA-Z0-9]|$)`, caseSensitive ? '' : 'i');
    keywordRegexCache.set(keyword, re);
  }
  return re;
}

export function matchTopics(text, topics) {
  const haystack = String(text ?? '');
  return topics
    .filter((topic) => topic.keywords.some((k) => keywordRegex(k).test(haystack)))
    .map((topic) => topic.id);
}

export function normalizeItem(raw, source, config) {
  const url = canonicalUrl(raw.url);
  const title = collapseWhitespace(raw.title);
  if (!url || !title) return null;

  const snippet = truncateAtWord(stripHtml(raw.summary ?? ''), config.limits.rawSnippetMaxChars);
  const tags = [...new Set([
    ...(source.impliedTags ?? []),
    ...matchTopics(`${title} ${snippet}`, config.topics),
  ])];
  const discussionUrl = raw.discussionUrl ? canonicalUrl(raw.discussionUrl) : null;

  return {
    id: `sig_${sha1(url).slice(0, 12)}`,
    title: truncateAtWord(title, 200),
    source: source.id,
    sourceName: source.name,
    url,
    discussionUrl: discussionUrl && discussionUrl !== url ? discussionUrl : null,
    author: raw.author ? collapseWhitespace(String(raw.author)).slice(0, 120) : null,
    publishedAt: raw.publishedAt ?? nowIso(),
    summary: snippet,
    tags,
    rawSnippet: snippet,
    importanceScore: 0,
    noveltyScore: 1,
    sourceCredibility: source.credibility,
    clusterId: null,
    status: 'new',
    externalScore: raw.externalScore ?? null,
    fetchedAt: nowIso(),
  };
}
