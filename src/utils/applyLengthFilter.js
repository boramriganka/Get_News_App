import { estimateFeedReadTime } from './readingTime';

// 'all' | 'short' (<5 min) | 'medium' (5–9 min) | 'long' (10+ min)
export function applyLengthFilter(articles, feedLength) {
  if (!feedLength || feedLength === 'all') return articles;
  return articles.filter((a) => {
    const mins = estimateFeedReadTime(a);
    if (feedLength === 'short') return mins <= 4;
    if (feedLength === 'medium') return mins >= 5 && mins <= 9;
    if (feedLength === 'long') return mins >= 10;
    return true;
  });
}
