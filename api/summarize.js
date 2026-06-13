// Vercel serverless function: fetch full article content and summarise with Claude.
// Falls back through: direct fetch → Wayback Machine → title+description metadata.
// If ANTHROPIC_API_KEY is absent, returns extractive (first 3 sentences) instead.

const PAYWALL_SIGNALS = [
  'subscribe to read', 'subscription required', 'sign in to read',
  'create a free account', 'already a subscriber', 'premium content',
  'to continue reading', 'this article is for subscribers',
  'subscribe for unlimited', 'member-only content', 'paywall',
];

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
    .substring(0, 8000);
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

function extractiveSummary(text) {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 40 && s.length < 500);
  return sentences
    .slice(0, 3)
    .map((s) => `• ${s}`)
    .join('\n');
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
      // Try Wayback Machine for paywalled content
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
        // Wayback unavailable — fall through to metadata
      }
    }
  } catch (_) {
    // Direct fetch failed — fall through to metadata
  }

  const fallbackText = [title, description].filter(Boolean).join('\n\n');
  const contentToSummarise = articleText || fallbackText;

  console.log(`[summarize] source=${contentSource} content_len=${contentToSummarise.length} url=${url.substring(0, 80)}`);

  if (!contentToSummarise) {
    return res.status(200).json({ error: 'No content available to summarise' });
  }

  // --- Step 2: Summarise ---
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (apiKey) {
    try {
      const prompt =
        `You are a concise news summariser. Read the article below and write exactly 3 bullet points (starting each with "• ") that capture the most important facts. Be specific, not vague. Do not start with "The article says". Output ONLY the 3 bullets, nothing else.\n\nARTICLE:\n${contentToSummarise}`;

      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 250,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: AbortSignal.timeout(12000),
      });

      const data = await resp.json();
      const summary = data?.content?.[0]?.text?.trim();

      if (summary) {
        return res.status(200).json({ summary, source: 'claude' });
      }
    } catch (_) {
      // Claude call failed — fall through to extractive
    }
  }

  // Extractive fallback
  const summary = extractiveSummary(contentToSummarise);
  return res.status(200).json({ summary, source: 'extractive' });
};
