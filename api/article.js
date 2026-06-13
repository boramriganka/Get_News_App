// Vercel serverless function: fetch a full article and return structured content.
// Used by ArticleDetail.js to render the real article inline on our platform.
// Pipeline: direct fetch → Wayback Machine → empty (caller shows fallback).

const { fetchHtml, extractParagraphs, extractByline, isPaywalled, fetchWayback } = require('./_helpers');

module.exports = async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Missing url parameter' });
  }

  let paragraphs = [];
  let byline = null;
  let source = 'failed';

  // --- Attempt 1: direct fetch ---
  try {
    const html = await fetchHtml(url);
    const extracted = extractParagraphs(html);
    if (!isPaywalled(extracted)) {
      paragraphs = extracted;
      byline = extractByline(html);
      source = 'article';
    } else {
      // --- Attempt 2: Wayback Machine snapshot ---
      try {
        const waybackHtml = await fetchWayback(url);
        if (waybackHtml) {
          const waybackParagraphs = extractParagraphs(waybackHtml);
          if (!isPaywalled(waybackParagraphs)) {
            paragraphs = waybackParagraphs;
            byline = extractByline(waybackHtml);
            source = 'wayback';
          }
        }
      } catch (_) {
        // Wayback unavailable — return empty so caller shows fallback
      }
    }
  } catch (_) {
    // Direct fetch failed — return empty so caller shows fallback
  }

  const wordCount = paragraphs.reduce((n, p) => n + p.split(/\s+/).length, 0);
  const readTime = Math.max(1, Math.ceil(wordCount / 220)); // 220 wpm average

  console.log(`[article] source=${source} paragraphs=${paragraphs.length} words=${wordCount} url=${url.substring(0, 80)}`);

  return res.status(200).json({ paragraphs, byline, wordCount, readTime, source });
};
