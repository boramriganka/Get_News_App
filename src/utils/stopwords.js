export const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'is', 'was', 'are', 'were', 'be', 'been',
  'has', 'have', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'this', 'that', 'it', 'its', 'as', 'not',
  'he', 'she', 'they', 'we', 'you', 'i', 'my', 'your', 'our', 'their',
  'how', 'what', 'why', 'when', 'where', 'which', 'who', 'if', 'about',
  'up', 'out', 'than', 'then', 'so', 'just', 'now', 'also', 'new',
]);

export function tokenize(str) {
  return (str ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}
