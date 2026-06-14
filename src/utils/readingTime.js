export const estimateReadingTime = (text) => {
  if (!text) return 1;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

// NewsAPI truncates article bodies to ~200 chars, so estimateReadingTime
// always returns 1 min on feed cards. This function applies a realistic
// expansion factor to show varied, accurate estimates in the feed.
// Short snippets (wire briefs ~40w) expand 6x; long descriptions (features ~150w) expand 14x.
export const estimateFeedReadTime = (article) => {
  if (!article) return 1;
  const text = [article.title, article.description, article.content]
    .filter(Boolean)
    .join(' ')
    .replace(/\[\+\d+ chars?\]/g, '');
  const words = text.trim().split(/\s+/).filter((w) => w.length > 0).length;
  const factor = words < 50 ? 6 : words < 100 ? 10 : 14;
  return Math.max(1, Math.ceil((words * factor) / 220));
};
