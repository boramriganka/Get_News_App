// One fetcher per source type in the registry (src/radar/config.json).
// Every fetcher returns raw items in a single shape:
//   { title, url, author, publishedAt, summary, externalScore, discussionUrl }

import { fetchText } from './util.mjs';
import { parseFeed } from './feeds.mjs';

async function fetchHackerNews(source) {
  const data = JSON.parse(await fetchText(source.url));
  return (data.hits ?? [])
    .map((hit) => ({
      title: hit.title ?? '',
      url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      author: hit.author ?? null,
      publishedAt: hit.created_at ?? null,
      summary: hit.story_text ?? '',
      externalScore: typeof hit.points === 'number' ? hit.points : null,
      discussionUrl: hit.objectID ? `https://news.ycombinator.com/item?id=${hit.objectID}` : null,
    }))
    .filter((item) => item.title && item.url);
}

async function fetchFeedSource(source) {
  let items = parseFeed(await fetchText(source.url));
  if (source.type === 'github-releases' && source.titlePrefix) {
    items = items.map((item) => ({ ...item, title: `${source.titlePrefix} ${item.title}` }));
  }
  return items.map((item) => ({ ...item, externalScore: null, discussionUrl: null }));
}

export async function fetchSource(source) {
  switch (source.type) {
    case 'hackernews':
      return fetchHackerNews(source);
    case 'feed':
    case 'arxiv':
    case 'github-releases':
      return fetchFeedSource(source);
    default:
      throw new Error(`Unknown source type "${source.type}" for source "${source.id}"`);
  }
}
