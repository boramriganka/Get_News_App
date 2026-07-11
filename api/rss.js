// Serverless RSS/Atom proxy — fetches a curated list of feeds for a given
// category and returns normalized articles in the same shape as the old
// NewsAPI proxy so the rest of the app is unchanged.

const FEEDS = {
  general: [
    { url: 'https://feeds.bbci.co.uk/news/rss.xml',       name: 'BBC News' },
    { url: 'https://www.theguardian.com/world/rss',        name: 'The Guardian' },
    { url: 'https://feeds.npr.org/1001/rss.xml',           name: 'NPR' },
    { url: 'https://rss.cnn.com/rss/edition.rss',          name: 'CNN' },
    { url: 'https://feeds.skynews.com/feeds/rss/world.xml', name: 'Sky News' },
  ],
  technology: [
    { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',     name: 'BBC News' },
    { url: 'https://www.theguardian.com/technology/rss',            name: 'The Guardian' },
    { url: 'https://techcrunch.com/feed/',                          name: 'TechCrunch' },
    { url: 'https://www.theverge.com/rss/index.xml',                name: 'The Verge' },
    { url: 'https://feeds.arstechnica.com/arstechnica/index',       name: 'Ars Technica' },
    { url: 'https://www.engadget.com/rss.xml',                      name: 'Engadget' },
    { url: 'https://www.wired.com/feed/rss',                        name: 'Wired' },
    { url: 'https://www.technologyreview.com/feed/',                 name: 'MIT Tech Review' },
  ],
  business: [
    { url: 'https://feeds.bbci.co.uk/news/business/rss.xml',  name: 'BBC News' },
    { url: 'https://www.theguardian.com/business/rss',         name: 'The Guardian' },
    { url: 'https://feeds.marketwatch.com/marketwatch/topstories/', name: 'MarketWatch' },
    { url: 'https://feeds.skynews.com/feeds/rss/business.xml', name: 'Sky News' },
  ],
  science: [
    { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', name: 'BBC News' },
    { url: 'https://www.theguardian.com/science/rss',                       name: 'The Guardian' },
    { url: 'https://www.sciencedaily.com/rss/top.xml',                      name: 'ScienceDaily' },
    { url: 'https://www.nasa.gov/news-release/feed/',                        name: 'NASA' },
  ],
  health: [
    { url: 'https://feeds.bbci.co.uk/news/health/rss.xml',  name: 'BBC News' },
    { url: 'https://www.theguardian.com/society/rss',        name: 'The Guardian' },
    { url: 'https://www.who.int/rss-feeds/news-english.xml', name: 'WHO' },
  ],
  sports: [
    { url: 'https://feeds.bbci.co.uk/sport/rss.xml',     name: 'BBC Sport' },
    { url: 'https://www.theguardian.com/sport/rss',       name: 'The Guardian' },
    { url: 'https://feeds.skynews.com/feeds/rss/sports.xml', name: 'Sky News' },
  ],
  entertainment: [
    { url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', name: 'BBC News' },
    { url: 'https://www.theguardian.com/culture/rss',                       name: 'The Guardian' },
    { url: 'https://variety.com/feed/',                                      name: 'Variety' },
    { url: 'https://www.hollywoodreporter.com/feed/',                        name: 'Hollywood Reporter' },
  ],
};

// ── XML helpers ──────────────────────────────────────────────────────────────

function stripCdata(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&[a-z]+;/g, '')
    .replace(/&#\d+;/g, '');
}

// Decode entities first so entity-encoded markup (e.g. &lt;p&gt; in Atom
// summaries) becomes real tags, then strip all tags, then collapse space.
function clean(raw) {
  if (!raw) return '';
  const decoded = decodeEntities(stripCdata(raw));
  return decoded.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function field(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? clean(m[1]) : '';
}

function attr(block, tag, a) {
  const m = block.match(new RegExp(`<${tag}[^>]*\\s${a}="([^"]*)"`, 'i'));
  return m ? m[1].trim() : '';
}

function imageFromBlock(block) {
  // media:content with type image
  let m = block.match(/<media:content[^>]+url="(https?:\/\/[^"]+)"[^>]*>/i);
  if (m && !/\.(mp4|webm|ogg|mp3|wav)/i.test(m[1])) return m[1];
  // media:thumbnail
  m = block.match(/<media:thumbnail[^>]+url="(https?:\/\/[^"]+)"/i);
  if (m) return m[1];
  // enclosure image
  m = block.match(/<enclosure[^>]+type="image\/[^"]*"[^>]+url="(https?:\/\/[^"]+)"/i)
    || block.match(/<enclosure[^>]+url="(https?:\/\/[^"]+)"[^>]+type="image\/[^"]*"/i);
  if (m) return m[1];
  // img src in HTML description
  m = block.match(/<img[^>]+src="(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i);
  if (m) return m[1];
  return null;
}

// ── RSS / Atom parsers ───────────────────────────────────────────────────────

function parseRss2(xml, sourceName) {
  const items = [];
  const re = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const b = m[1];
    const title = field(b, 'title');
    // <link> in RSS 2.0 is often a plain text node (not self-closing)
    const linkTag = b.match(/<link>([^<]+)<\/link>/i);
    const link = linkTag ? linkTag[1].trim() : attr(b, 'link', 'href');
    if (!title || !link) continue;
    const pubDate = field(b, 'pubDate') || field(b, 'dc:date') || field(b, 'updated');
    let publishedAt = new Date().toISOString();
    try { if (pubDate) publishedAt = new Date(pubDate).toISOString(); } catch {}
    items.push({
      title,
      description: (field(b, 'description') || field(b, 'summary')).substring(0, 500),
      url: link,
      urlToImage: imageFromBlock(b),
      publishedAt,
      author: field(b, 'dc:creator') || field(b, 'author') || null,
      source: { name: sourceName, id: null },
    });
  }
  return items;
}

function parseAtom(xml, sourceName) {
  const items = [];
  const re = /<entry>([\s\S]*?)<\/entry>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const b = m[1];
    const title = field(b, 'title');
    // Prefer rel="alternate" link, then any link with href
    const altMatch = b.match(/<link[^>]+rel="alternate"[^>]+href="([^"]+)"/i)
      || b.match(/<link[^>]+href="([^"]+)"[^>]*>/i);
    const link = altMatch ? altMatch[1] : '';
    if (!title || !link) continue;
    const pub = field(b, 'published') || field(b, 'updated');
    let publishedAt = new Date().toISOString();
    try { if (pub) publishedAt = new Date(pub).toISOString(); } catch {}
    items.push({
      title,
      description: (field(b, 'summary') || field(b, 'content')).substring(0, 500),
      url: link,
      urlToImage: imageFromBlock(b),
      publishedAt,
      author: field(b, 'name') || null, // <author><name>
      source: { name: sourceName, id: null },
    });
  }
  return items;
}

function parseFeed(xml, sourceName) {
  const isAtom = /<feed\b/i.test(xml) && /<entry\b/i.test(xml);
  return isAtom ? parseAtom(xml, sourceName) : parseRss2(xml, sourceName);
}

// ── Main handler ─────────────────────────────────────────────────────────────

export default async (req, res) => {
  const { category } = req.query;
  const feeds = FEEDS[category];

  if (!feeds) {
    return res.status(400).json({ status: 'error', message: `Unknown category: ${category}` });
  }

  const fetchFeed = async ({ url, name }) => {
    try {
      const r = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; JournalBot/1.0)',
          Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
        },
        signal: AbortSignal.timeout(6000),
      });
      if (!r.ok) return [];
      const xml = await r.text();
      return parseFeed(xml, name);
    } catch {
      return [];
    }
  };

  const batches = await Promise.all(feeds.map(fetchFeed));
  const articles = batches.flat().filter((a) => a.title && a.url);

  return res.status(200).json({ status: 'ok', articles });
};
