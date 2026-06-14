// Filter articles down to a chosen set of source names. An empty selection
// means "all sources" (no filtering). Case-insensitive match on source.name.
export function applySourceFilter(articles, selectedSources) {
  if (!selectedSources || selectedSources.size === 0) return articles;
  const wanted = new Set([...selectedSources].map((s) => s.toLowerCase()));
  return articles.filter((a) => wanted.has((a.source?.name ?? '').toLowerCase()));
}

// Distinct, sorted list of source names present in a set of articles.
export function distinctSources(articles) {
  const names = new Set();
  for (const a of articles) {
    const name = a.source?.name;
    if (name) names.add(name);
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}
