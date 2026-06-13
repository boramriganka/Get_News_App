// Vercel serverless function: fetch full article + extractive summarisation.
// Zero external API dependencies — no AI service, no API keys, no cost ever.
// Pipeline: direct fetch → Wayback Machine fallback → title+description fallback
// Summarisation: TF-IDF-style sentence scoring with title-boost and position weighting.

const PAYWALL_SIGNALS = [
  'subscribe to read', 'subscription required', 'sign in to read',
  'create a free account', 'already a subscriber', 'premium content',
  'to continue reading', 'this article is for subscribers',
  'subscribe for unlimited', 'member-only content', 'paywall',
];

const STOPWORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','is','was','are','were','be','been','has','have','had','do',
  'does','did','this','that','it','its','as','not','he','she','they','we',
  'you','i','my','your','our','their','will','would','could','should',
  'may','may','might','his','her','its','if','then','than','so','about',
  'up','out','said','says','also','one','two','three','new','more',
]);

async function fetchHtml(url, timeoutMs = 6000) {
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function extractText(html) {
  let s = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '');

  const target =
    s.match(/<article[\s\S]*?<\/article>/i)?.[0] ||
    s.match(/<main[\s\S]*?<\/main>/i)?.[0] ||
    s;

  return target
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 10000);
}

function isPaywalled(text) {
  if (text.length < 250) return true;
  const lower = text.toLowerCase();
  return PAYWALL_SIGNALS.some((s) => lower.includes(s));
}

async function fetchWayback(url) {
  const check = await fetch(
    `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`,
    { signal: AbortSignal.timeout(4000) }
  );
  const json = await check.json();
  const snapshot = json?.archived_snapshots?.closest?.url;
  if (!snapshot) return null;
  return fetchHtml(snapshot, 6000);
}

function tokenise(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

// TF-style extractive summariser: scores each sentence by word frequency,
// title-keyword overlap, and position. Returns top-3 in document order.
function summarise(text, title = '') {
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 50 && s.length < 600);

  if (sentences.length === 0) return null;
  if (sentences.length <= 3) return sentences.map((s) => `• ${s}`).join('\n');

  // Word frequency across full text
  const allWords = tokenise(text);
  const freq = {};
  for (const w of allWords) freq[w] = (freq[w] || 0) + 1;

  // Normalise by max frequency so scores are 0-1
  const maxFreq = Math.max(...Object.values(freq), 1);
  for (const w in freq) freq[w] /= maxFreq;

  // Title keywords get a score bonus
  const titleWords = new Set(tokenise(title));

  const scored = sentences.map((sentence, i) => {
    const words = tokenise(sentence);
    if (words.length === 0) return { sentence, score: 0, i };

    // Average normalised frequency of words in this sentence
    let score = words.reduce((sum, w) => sum + (freq[w] || 0), 0) / words.length;

    // Bonus for sentences that share keywords with the title (most relevant)
    const titleOverlap = words.filter((w) => titleWords.has(w)).length;
    score += titleOverlap * 0.3;

    // News articles front-load key info — first 20% of sentences score higher
    const pos = i / sentences.length;
    if (pos < 0.2) score *= 1.4;
    else if (pos > 0.85) score *= 1.1; // Conclusion often has key takeaway

    // Penalise very short (likely a subheading or fragment) or very long sentences
    if (words.length < 8 || words.length > 70) score *= 0.6;

    return { sentence, score, i };
  });

  // Take top 3 by score, then re-sort into document order for natural reading
  const top3 = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i);

  return top3.map((s) => `• ${s.sentence}`).join('\n');
}

module.exports = async (req, res) => {
  const { url, title, description } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Missing url parameter' });
  }

  // --- Step 1: Acquire full article content ---
  let articleText = null;
  let contentSource = 'metadata';

  try {
    const html = await fetchHtml(url);
    const text = extractText(html);
    if (!isPaywalled(text)) {
      articleText = text;
      contentSource = 'article';
    } else {
      try {
        const waybackHtml = await fetchWayback(url);
        if (waybackHtml) {
          const waybackText = extractText(waybackHtml);
          if (!isPaywalled(waybackText)) {
            articleText = waybackText;
            contentSource = 'wayback';
          }
        }
      } catch (_) {
        // Wayback unavailable
      }
    }
  } catch (_) {
    // Direct fetch failed
  }

  const fallbackText = [title, description].filter(Boolean).join(' ');
  const contentToSummarise = articleText || fallbackText;

  console.log(
    `[summarize] source=${contentSource} len=${contentToSummarise.length} url=${url.substring(0, 80)}`
  );

  if (!contentToSummarise) {
    return res.status(200).json({ error: 'No content available to summarise' });
  }

  // --- Step 2: Extractive summarisation (no external API) ---
  const summary = summarise(contentToSummarise, title);

  if (!summary) {
    return res.status(200).json({ error: 'Could not extract summary' });
  }

  return res.status(200).json({ summary, source: contentSource });
};
