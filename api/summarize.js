// Vercel serverless function: extract key sentences from a full article.
// Zero external API dependencies — no AI service, no API keys, no cost ever.
// Pipeline: direct fetch → Wayback Machine fallback → title+description fallback.
// Summarisation: TF-IDF-style sentence scoring (frequency + title-boost + position).

const { fetchHtml, extractText, isPaywalled, fetchWayback, extractParagraphs } = require('./_helpers');

const STOPWORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','is','was','are','were','be','been','has','have','had','do',
  'does','did','this','that','it','its','as','not','he','she','they','we',
  'you','i','my','your','our','their','will','would','could','should',
  'may','might','his','her','if','then','than','so','about','up','out',
  'said','says','also','one','two','three','new','more','over','just',
]);

function tokenise(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function summarise(text, title = '') {
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 50 && s.length < 600);

  if (sentences.length === 0) return null;
  if (sentences.length <= 3) return sentences.map((s) => `• ${s}`).join('\n');

  // Word frequency across full text (normalised 0–1)
  const allWords = tokenise(text);
  const freq = {};
  for (const w of allWords) freq[w] = (freq[w] || 0) + 1;
  const maxFreq = Math.max(...Object.values(freq), 1);
  for (const w in freq) freq[w] /= maxFreq;

  const titleWords = new Set(tokenise(title));

  const scored = sentences.map((sentence, i) => {
    const words = tokenise(sentence);
    if (words.length === 0) return { sentence, score: 0, i };

    let score = words.reduce((sum, w) => sum + (freq[w] || 0), 0) / words.length;
    score += words.filter((w) => titleWords.has(w)).length * 0.3;

    const pos = i / sentences.length;
    if (pos < 0.2) score *= 1.4;
    else if (pos > 0.85) score *= 1.1;
    if (words.length < 8 || words.length > 70) score *= 0.6;

    return { sentence, score, i };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((s) => `• ${s.sentence}`)
    .join('\n');
}

module.exports = async (req, res) => {
  const { url, title, description } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Missing url parameter' });
  }

  let articleText = null;
  let contentSource = 'metadata';

  try {
    const html = await fetchHtml(url);
    const paragraphs = extractParagraphs(html);
    if (!isPaywalled(paragraphs)) {
      articleText = paragraphs.join('\n\n');
      contentSource = 'article';
    } else {
      try {
        const waybackHtml = await fetchWayback(url);
        if (waybackHtml) {
          const waybackParagraphs = extractParagraphs(waybackHtml);
          if (!isPaywalled(waybackParagraphs)) {
            articleText = waybackParagraphs.join('\n\n');
            contentSource = 'wayback';
          }
        }
      } catch (_) { /* fall through */ }
    }
  } catch (_) { /* fall through */ }

  const fallbackText = [title, description].filter(Boolean).join(' ');
  const contentToSummarise = articleText || fallbackText;

  console.log(`[summarize] source=${contentSource} len=${contentToSummarise.length} url=${url.substring(0, 80)}`);

  if (!contentToSummarise) {
    return res.status(200).json({ error: 'No content available to summarise' });
  }

  const summary = summarise(contentToSummarise, title);
  if (!summary) {
    return res.status(200).json({ error: 'Could not extract summary' });
  }

  return res.status(200).json({ summary, source: contentSource });
};
