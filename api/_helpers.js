// Shared helpers for article-fetching serverless functions.
// Leading underscore prevents Vercel from treating this as a route.

const PAYWALL_SIGNALS = [
  'subscribe to read', 'subscription required', 'sign in to read',
  'create a free account', 'already a subscriber', 'premium content',
  'to continue reading', 'this article is for subscribers',
  'subscribe for unlimited', 'member-only content', 'paywall',
  'sign up to read', 'register to read', 'login to continue',
];

async function fetchHtml(url, timeoutMs = 7000) {
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cache-Control': 'no-cache',
    },
    signal: AbortSignal.timeout(timeoutMs),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Returns structured paragraph array — preserves natural article flow.
function extractParagraphs(html) {
  let s = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<figure[\s\S]*?<\/figure>/gi, '')
    .replace(/<form[\s\S]*?<\/form>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '');

  // Prefer <article> or <main> for content targeting
  const target =
    s.match(/<article[\s\S]*?<\/article>/i)?.[0] ||
    s.match(/<main[\s\S]*?<\/main>/i)?.[0] ||
    s;

  // Extract every <p> tag
  const pTags = [...target.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];

  const clean = (raw) =>
    raw
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();

  return pTags
    .map((m) => clean(m[1]))
    .filter((p) => p.length > 40);
}

// Best-effort byline extraction from meta tags and common markup patterns.
function extractByline(html) {
  const patterns = [
    /<meta[^>]*name=["']author["'][^>]*content=["']([^"']{3,80})["']/i,
    /<meta[^>]*property=["']article:author["'][^>]*content=["']([^"']{3,80})["']/i,
    /["']author["'][^>]*>([A-Z][a-z]+(?: [A-Z][a-z]+){1,3})</,
    /\bBy\s+([A-Z][a-z]+(?: [A-Z][a-z]+){1,3})\b/,
  ];
  for (const pat of patterns) {
    const m = html.match(pat);
    const candidate = m?.[1]?.trim();
    // Reject obvious non-names (URLs, long strings, pure lowercased handles)
    if (candidate && candidate.length < 60 && !/https?:|@/.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

function isPaywalled(paragraphs) {
  if (paragraphs.length < 2) return true;
  const combined = paragraphs.join(' ').toLowerCase();
  const wordCount = combined.split(/\s+/).length;
  // Fewer than 80 meaningful words after stripping noise is a strong paywall signal
  if (wordCount < 80) return true;
  return PAYWALL_SIGNALS.some((s) => combined.includes(s));
}

async function fetchWayback(url) {
  const check = await fetch(
    `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`,
    { signal: AbortSignal.timeout(4000) }
  );
  const json = await check.json();
  const snapshot = json?.archived_snapshots?.closest?.url;
  if (!snapshot) return null;
  return fetchHtml(snapshot, 7000);
}

// Plain-text fallback (for the summariser)
function extractText(html) {
  const paragraphs = extractParagraphs(html);
  return paragraphs.join('\n\n').substring(0, 10000);
}

module.exports = { fetchHtml, extractParagraphs, extractByline, extractText, isPaywalled, fetchWayback };
