/**
 * Filter articles against the active mute list.
 * Pure function — does not mutate the input array.
 * @param {object[]} articles
 * @param {object[]} muteItems - from muteFiltersSlice
 * @returns {object[]}
 */
export function applyMuteFilters(articles, muteItems) {
  if (!Array.isArray(muteItems) || muteItems.length === 0) return articles;

  const sourceMutes = new Set(
    muteItems.filter((m) => m.type === 'source').map((m) => m.value)
  );
  const keywordMutes = muteItems
    .filter((m) => m.type === 'keyword')
    .map((m) => m.value);

  return articles.filter((article) => {
    const name = (article?.source?.name ?? '').toLowerCase();
    if (sourceMutes.has(name)) return false;
    if (keywordMutes.length === 0) return true;
    const text = `${article?.title ?? ''} ${article?.description ?? ''}`.toLowerCase();
    return !keywordMutes.some((kw) => text.includes(kw));
  });
}
