// Shared primitives for the Tech Radar pipeline. Node stdlib only, so the
// 20-minute ingest job can run in CI without an npm install.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const site = JSON.parse(readFileSync(new URL('../../src/config/site.json', import.meta.url), 'utf8'));

export const sha1 = (value) => createHash('sha1').update(String(value)).digest('hex');

export const nowIso = () => new Date().toISOString();

export const clamp01 = (n) => Math.max(0, Math.min(1, n));

export const round2 = (n) => Math.round(n * 100) / 100;

export const hoursAgo = (iso) => (Date.now() - Date.parse(iso)) / 36e5;

export const collapseWhitespace = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

export const stripHtml = (s) => collapseWhitespace(String(s ?? '').replace(/<[^>]*>/g, ' '));

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘',
  rdquo: '”', ldquo: '“', copy: '©',
};

export function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m);
}

export function truncateAtWord(s, max) {
  const text = collapseWhitespace(s);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.]+$/, '') + '…';
}

// Tracking params are stripped so the same story shared through different
// channels hashes to the same signal id.
const TRACKING_PARAM = /^(utm_|ref$|ref_|fbclid|gclid|mc_cid|mc_eid|cmpid)/;

export function canonicalUrl(input) {
  if (!input) return null;
  let url;
  try {
    url = new URL(String(input).trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  url.hash = '';
  url.hostname = url.hostname.toLowerCase();
  const kept = [...url.searchParams.entries()].filter(([k]) => !TRACKING_PARAM.test(k.toLowerCase()));
  url.search = '';
  for (const [k, v] of kept) url.searchParams.append(k, v);
  let out = url.toString();
  if (url.pathname !== '/' && !url.search && out.endsWith('/')) out = out.slice(0, -1);
  return out;
}

const STOPWORDS = new Set(
  ('a an and are as at be but by for from has have how i if in into is it its more no not now of on or out '
    + 'over so than that the their then there these they this to under up use using was we what when where '
    + 'which who why will with you your').split(' ')
);

export function titleTokens(title) {
  const tokens = String(title ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.+#-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.+#-]+|[.+#-]+$/g, ''))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
  return new Set(tokens);
}

export function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const t of a) if (b.has(t)) intersection += 1;
  return intersection / (a.size + b.size - intersection);
}

// Lowercased word sequence used for the copied-text check in the safety gate.
export function normalizedWords(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export async function fetchText(url, { timeoutMs = 15000, retries = 2 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'follow',
        headers: {
          'user-agent': `TechRadarBot/1.0 (+${site.url}/radar)`,
          accept: 'application/rss+xml, application/atom+xml, application/xml, application/json, text/xml, */*',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (error) {
      lastError = error;
      if (attempt < retries) await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
    }
  }
  throw lastError;
}
