/**
 * Build-time RSS / Atom feed generator.
 * Imports ONLY pure data — no React, no JSX, no styled-components, no browser globals.
 * Run: node scripts/generate-rss.mjs
 * Called automatically via the `prebuild` npm script.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const PUBLIC = resolve(ROOT, 'public');

// ---- Blog post data (loaded as raw JS via dynamic import) ----
// We read the combined posts files directly and flatten them.
// Each post: { slug, title, excerpt, date, tags, content: [{ type, text?, items?, caption? }] }

let blogPosts = [];
try {
  // Load each post collection as dynamic imports (Node can handle plain ESM)
  const postFiles = [
    '../src/data/posts/engineering1.js',
    '../src/data/posts/engineering2.js',
    '../src/data/posts/design1.js',
    '../src/data/posts/design2.js',
    '../src/data/posts/colorPalette.js',
    '../src/data/posts/craft.js',
    '../src/data/posts/newsApp.js',
  ];

  for (const file of postFiles) {
    const mod = await import(new URL(file, import.meta.url));
    const posts = mod.default ?? [];
    blogPosts.push(...posts);
  }

  // Sort newest first (date field: 'YYYY-MM-DD')
  blogPosts.sort((a, b) => b.date.localeCompare(a.date));
} catch (err) {
  console.error('[rss] Failed to load blog posts:', err.message);
  process.exit(1);
}

// ---- Utilities ----

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function flattenBlocks(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .map((block) => {
      const text = block.text ?? block.content ?? '';
      switch (block.type) {
        case 'p': return text;
        case 'h2':
        case 'h3': return text;
        case 'quote': return `"${text}"`;
        case 'ul':
        case 'list': return (block.items ?? []).join('. ');
        case 'image': return block.caption ?? block.alt ?? '';
        case 'code': return text;
        default: return text;
      }
    })
    .filter(Boolean)
    .join(' ');
}

function formatRfc2822(dateStr) {
  return new Date(dateStr + 'T12:00:00Z').toUTCString();
}

function formatIso8601(dateStr) {
  return new Date(dateStr + 'T12:00:00Z').toISOString();
}

const SITE_URL = 'https://boramriganka.github.io/get_news_app';
const BLOG_URL = `${SITE_URL}/blog`;
const FEED_TITLE = 'Journal Blog';
const FEED_DESCRIPTION = 'Essays on engineering, design, and the craft of building for the web.';
const AUTHOR_NAME = 'Mriganka Bora';
const AUTHOR_EMAIL = 'blog@journal.dev';
const NOW = new Date().toUTCString();
const MAX_ITEMS = 20;

const items = blogPosts.slice(0, MAX_ITEMS);

// ---- RSS 2.0 ----

const rssItems = items
  .map((post) => {
    const link = `${BLOG_URL}/${post.slug}`;
    const description = post.excerpt ?? flattenBlocks(post.content).slice(0, 280);
    return `
  <item>
    <title>${escapeXml(post.title)}</title>
    <link>${escapeXml(link)}</link>
    <guid isPermaLink="true">${escapeXml(link)}</guid>
    <pubDate>${formatRfc2822(post.date)}</pubDate>
    <description>${escapeXml(description)}</description>
    <content:encoded><![CDATA[${flattenBlocks(post.content)}]]></content:encoded>
    ${(post.tags ?? []).map((t) => `<category>${escapeXml(t)}</category>`).join('\n    ')}
  </item>`;
  })
  .join('');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(FEED_TITLE)}</title>
    <link>${escapeXml(BLOG_URL)}</link>
    <description>${escapeXml(FEED_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${NOW}</lastBuildDate>
    <atom:link href="${escapeXml(SITE_URL)}/rss.xml" rel="self" type="application/rss+xml"/>
    <managingEditor>${escapeXml(AUTHOR_EMAIL)} (${escapeXml(AUTHOR_NAME)})</managingEditor>
    ${rssItems}
  </channel>
</rss>`;

// ---- Atom 1.0 ----

const atomEntries = items
  .map((post) => {
    const link = `${BLOG_URL}/${post.slug}`;
    const summary = post.excerpt ?? flattenBlocks(post.content).slice(0, 280);
    return `
  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${escapeXml(link)}" rel="alternate"/>
    <id>${escapeXml(link)}</id>
    <updated>${formatIso8601(post.date)}</updated>
    <summary>${escapeXml(summary)}</summary>
    <content type="text"><![CDATA[${flattenBlocks(post.content)}]]></content>
    <author><name>${escapeXml(AUTHOR_NAME)}</name></author>
    ${(post.tags ?? []).map((t) => `<category term="${escapeXml(t)}"/>`).join('\n    ')}
  </entry>`;
  })
  .join('');

const atomXml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(FEED_TITLE)}</title>
  <link href="${escapeXml(BLOG_URL)}" rel="alternate"/>
  <link href="${escapeXml(SITE_URL)}/atom.xml" rel="self"/>
  <id>${escapeXml(BLOG_URL)}/</id>
  <updated>${new Date().toISOString()}</updated>
  <subtitle>${escapeXml(FEED_DESCRIPTION)}</subtitle>
  <author><name>${escapeXml(AUTHOR_NAME)}</name></author>
  ${atomEntries}
</feed>`;

// ---- Write files ----

try {
  mkdirSync(PUBLIC, { recursive: true });
  writeFileSync(resolve(PUBLIC, 'rss.xml'), rssXml, 'utf8');
  writeFileSync(resolve(PUBLIC, 'atom.xml'), atomXml, 'utf8');
  console.log(`[rss] Generated rss.xml and atom.xml (${items.length} posts)`);
} catch (err) {
  console.error('[rss] Failed to write feed files:', err.message);
  process.exit(1);
}
