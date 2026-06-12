// Minimal RSS 2.0 / Atom parser. Deliberately small: the registry only
// contains well-formed feeds from official sources, and a malformed feed
// degrades to "no items from this source" rather than a crash.

import { collapseWhitespace, decodeEntities, stripHtml } from './util.mjs';

const stripCdata = (s) => String(s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');

function tagText(block, ...tags) {
  for (const tag of tags) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}\\s*>`, 'i');
    const m = block.match(re);
    if (m) {
      const value = collapseWhitespace(decodeEntities(stripCdata(m[1])));
      if (value) return value;
    }
  }
  return '';
}

function itemAuthor(block) {
  const dc = tagText(block, 'dc:creator');
  if (dc) return stripHtml(dc);
  const m = block.match(/<author(?:\s[^>]*)?>([\s\S]*?)<\/author\s*>/i);
  if (!m) return '';
  const name = tagText(m[1], 'name');
  return stripHtml(name || decodeEntities(stripCdata(m[1])));
}

function itemLink(block) {
  let fallback = null;
  for (const [, attrs = '', inner = ''] of block.matchAll(/<link\b([^>]*?)\/?>(?:([\s\S]*?)<\/link\s*>)?/gi)) {
    const href = (attrs.match(/href\s*=\s*"([^"]*)"/i) || attrs.match(/href\s*=\s*'([^']*)'/i) || [])[1];
    const rel = (attrs.match(/rel\s*=\s*"([^"]*)"/i) || attrs.match(/rel\s*=\s*'([^']*)'/i) || [])[1];
    if (href) {
      if (!rel || rel === 'alternate') return decodeEntities(href);
      if (!fallback) fallback = decodeEntities(href);
    } else {
      const text = collapseWhitespace(decodeEntities(stripCdata(inner)));
      if (text) return text; // RSS 2.0 <link>https://…</link>
    }
  }
  return fallback;
}

function toIso(value) {
  const t = Date.parse(value);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

export function parseFeed(xml) {
  const items = [];
  for (const m of String(xml ?? '').matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1\s*>/gi)) {
    const block = m[0];
    const title = tagText(block, 'title');
    const url = itemLink(block);
    if (!title || !url) continue;
    items.push({
      title,
      url,
      author: itemAuthor(block) || null,
      publishedAt: toIso(tagText(block, 'pubDate', 'published', 'updated', 'dc:date')),
      summary: stripHtml(tagText(block, 'description', 'summary', 'content', 'content:encoded')),
    });
  }
  return items;
}
