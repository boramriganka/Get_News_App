/**
 * Newsroom fixture standing in for the live NewsAPI feed.
 *
 * In production the loader would call the existing first-party proxy
 * (`/api/news`, already in the repo) server-side and return the first batch as
 * the route's initial state — exactly the "SSR initial + client refresh"
 * pattern the audit flagged for /news. The PoC's resource route
 * app/routes/api.news.js serves this fixture so the client-refresh half of the
 * pattern is also demonstrable end to end.
 */
export const NEWS_FIXTURE = [
  {
    id: "n1",
    headline: "New benchmark exposes weaknesses in AI coding agents",
    source: "The Verge",
    url: "https://www.theverge.com/",
    publishedAt: "2026-06-20T09:00:00Z",
    summary:
      "A fresh evaluation suite finds that agentic coding tools still struggle with real deployment workflows, despite strong results on isolated tasks.",
  },
  {
    id: "n2",
    headline: "Browsers ship native support for the View Transitions API",
    source: "Wired",
    url: "https://www.wired.com/",
    publishedAt: "2026-06-20T07:30:00Z",
    summary:
      "Cross-document view transitions reach stable channels, letting multi-page apps animate navigations without a single-page-app framework.",
  },
  {
    id: "n3",
    headline: "Retrieval-augmented generation moves on-device",
    source: "Ars Technica",
    url: "https://arstechnica.com/",
    publishedAt: "2026-06-20T06:10:00Z",
    summary:
      "Smaller embedding models make local RAG practical on laptops, shifting where private document search runs.",
  },
];

export function getNewsBatch({ offset = 0, limit = 3 } = {}) {
  return {
    items: NEWS_FIXTURE.slice(offset, offset + limit),
    total: NEWS_FIXTURE.length,
    generatedAt: new Date().toISOString(),
  };
}
