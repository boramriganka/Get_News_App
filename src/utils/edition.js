// The editor of the paper: decides how important a story is, which page it goes on, and how
// much room it gets. Nothing here is a matter of taste. The feed says how many
// papers write about something, how high a story was placed and when it came in, and that is
// all that counts.
import { clusterArticles } from './deduplicateArticles';
import { cleanArticleContent } from './cleanContent';
import { findSubjects } from './subjects';

const HOUR = 3600000;

const SECTIONS = [
  ['World and nation', ['general']],
  ['Business', ['business']],
  ['Technology', ['technology']],
  ['Science and health', ['science', 'health']],
  ['Arts', ['entertainment']],
  ['Sport', ['sports']],
];
export const sectionOf = (a) => SECTIONS.find(([, c]) => c.includes(a.category))?.[0] || SECTIONS[0][0];

const SIGNS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const plain = (t) => (t || '').replace(/<[^>]+>/g, ' ')
  .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, x) => { const n = x[0] === '#' ? parseInt(x.replace(/^#x/i, '').replace('#', ''), /^#x/i.test(x) ? 16 : 10) : 0; return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : SIGNS[x.toLowerCase()] || all; })
  .replace(/\s+/g, ' ').trim();

// Headlines arrive as "Headline - Paper". The paper is printed elsewhere.
export const headline = (a) => {
  const name = a.source?.name;
  let title = plain(a.title);
  if (name && title.toLowerCase().endsWith(` - ${name.toLowerCase()}`)) title = title.slice(0, -name.length - 3);
  // Some sign twice, or under another name: "- GSMArena.com news", "- WSJ".
  const [, rest, sign] = title.match(/^(.{12,}) [-–|] ([^-–|]{2,40})$/) || [];
  if (!sign) return title;
  const flat = (t) => (t || '').toLowerCase().replace(/^the |\.(com|org|net)\b|[^a-z0-9]/g, '');
  const place = flat(name) + (a.url || '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0].replace(/[^a-z0-9]/g, '');
  const known = /^[A-Z0-9]/.test(sign) && sign.split(/\s+/).map(flat).some((w) => w.length > 3 && w !== 'news' && place.includes(w));
  return known || place.includes(flat(sign)) || /^(AP|BBC|Yahoo|WSJ|ABC|NBC|CBS|Fox)\b|\.com$/i.test(sign) ? rest : title;
};

// What a website puts around an article, and nobody wants to read in one.
const CLUTTER = /(hide|toggle) caption|\badd .{2,40} (to|on) google|required part of this site|ad blocker|^\W*(share|advertisement|sign up|subscribe|read more|listen|image credit|follow us|\d+ comments?)\b|all rights reserved|getty images|min(ute)? read\b|newsletter|javascript is/i;
// Three or more sharing buttons in a row, in the middle of a paragraph.
const BUTTONS = /(?:(?:see all topics|email|copy link|post to (?:x|facebook|threads)|link copied!?|download app|follow us|follow|share|tweet|print|add \w+ (?:on|to) google|summary|whatsapp|linkedin|post)\b!?\s*){3,}/gi;
export const withoutButtons = (p) => p.replace(BUTTONS, ' ').replace(/\s+/g, ' ').trim();
export const isClutter = (p) => p.length < 420 && CLUTTER.test(p);

// What there is to print before the whole text has been fetched.
export const opening = (a) => {
  const first = plain(a.description);
  const raw = plain(cleanArticleContent(a.content));
  const rest = (isClutter(raw) ? '' : raw).replace(/\s*…\s*$/, '…');
  if (!rest || !first) return first || rest;
  return rest.slice(0, 40) === first.slice(0, 40) ? (rest.length > first.length ? rest : first) : `${first} ${rest}`;
};

/* ---------- How important? ---------- */

export const importance = ({ lead, papers, subject }, now) => {
  // Writing about the same subject is less than carrying the same story.
  const carried = Math.min(1, Math.log2(Math.max(1, papers, (subject?.papers || 0) * 0.6)) / 3); // eight papers or more is the most
  const placed = 1 / (1 + (lead.rank ?? 20) / 6);
  const age = Math.max(0, now - new Date(lead.publishedAt || 0)) / HOUR;
  const fresh = Math.exp(-age / 18);
  return (0.5 * carried + 0.3 * placed + 0.2 * fresh) * (lead.category === 'general' ? 1 : 0.85);
};

// The same thing in words, for whoever wonders why something is printed so large.
export const ago = (date, now) => {
  const m = Math.round((now - new Date(date)) / 60000);
  if (!(m >= 0)) return '';
  if (m < 60) return m < 2 ? 'just now' : `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 36) return h === 1 ? 'an hour ago' : `${h} hours ago`;
  return `${Math.round(h / 24)} days ago`;
};

/* ---------- Which page? ---------- */

const FRONT = 13;
const INSIDE = 11;
const LEAST = 4;

const weigh = (stories) => {
  const s = stories.map((x) => x.score);
  const [low, high] = [Math.min(...s), Math.max(...s)];
  return stories.map((x, i) => ({ ...x, weight: i === 0 ? 8 : 1 + 4.5 * ((x.score - low) / (high - low || 1)) ** 1.3 }));
};

// The first story needs a picture, if one of the first few has one.
const picturedFirst = (list) => {
  const i = list.slice(0, 3).findIndex((s) => s.lead.urlToImage);
  return i > 0 ? [list[i], ...list.slice(0, i), ...list.slice(i + 1)] : list;
};

export const makeEdition = (articles, now = Date.now(), most = 0) => {
  const [onFront, onEach] = most ? [most, most] : [FRONT, INSIDE]; // a small sheet has room for fewer
  // The very same headline in two papers is one story, however short it is.
  const same = {};
  const list = (articles || []).filter((a) => a?.title && a.url);
  const subjectOf = findSubjects(list.map((a) => ({ ...a, title: headline(a), description: plain(a.description) })));
  const stories = clusterArticles([...list]
    .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99) || (a.url < b.url ? -1 : 1))
    .filter((a) => { const k = headline(a).toLowerCase(); if (same[k]) { same[k].push(a); return false; } same[k] = [a]; return true; })
    .map((a) => ({ ...a, title: headline(a) })))
    .map((c) => {
      const members = c.members.flatMap((a) => same[a.title.toLowerCase()]);
      const papers = new Set(members.map((a) => a.source?.name).filter(Boolean)).size;
      const lead = members.reduce((best, a) => ((!!a.urlToImage - !!best.urlToImage || (best.rank ?? 99) - (a.rank ?? 99)) > 0 ? a : best));
      const story = { id: lead._id, lead, papers: Math.max(1, papers), others: members.filter((m) => m !== lead), section: sectionOf(lead), subject: subjectOf(headline(lead)) };
      return { ...story, score: importance(story, now) };
    })
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  if (!stories.length) return [];

  // No more than three from one section on the front, or a day with a big match is all sport.
  // And no more than two on one subject.
  const count = {};
  const front = [];
  stories.forEach((s) => {
    const room = s.section === SECTIONS[0][0] ? 6 : 3;
    if (front.length < onFront && (count[s.section] || 0) < room && (!s.subject || (count[`#${s.subject.key}`] || 0) < 2)) {
      [s.section, `#${s.subject?.key}`].forEach((k) => { count[k] = (count[k] || 0) + 1; });
      front.push(s); }
  });
  const taken = new Set(front);
  const pages = [{ name: 'Front page', stories: weigh(picturedFirst(front)) }];
  SECTIONS.forEach(([name]) => {
    const rest = stories.filter((s) => s.section === name && !taken.has(s)).slice(0, onEach);
    if (rest.length >= LEAST) pages.push({ name, stories: weigh(picturedFirst(rest)) });
  });
  return pages;
};

/* ---------- How much room? ---------- */

const chunk = (list, sizes, tidy) => {
  const out = [];
  let i = 0;
  for (let k = 0; i < list.length; k += 1) { const n = sizes[Math.min(k, sizes.length - 1)]; out.push(list.slice(i, i + n)); i += n; }
  // One story left over would run across the whole page and look like the most important one.
  if (!tidy) return out;
  const [last, before] = [out[out.length - 1], out[out.length - 2]];
  if (last?.length === 1 && before?.length > 2) last.unshift(before.pop());
  else if (last?.length === 1 && before?.length === 2) { before.push(...last); out.pop(); }
  return out;
};

// A page is a pile of bands. A band is a row of columns, and a column holds one story or two.
const PLANS = {
  12: { bands: [5, 4, 4], put: (b, n, flip) => {
    if (n === 0) return b.length > 3 ? [[b[3], b[4]], [b[0]], [b[1], b[2]]] : [[b[0]], [b[1], b[2]]];
    const g = n === 1 && b.length === 4 ? [[b[0]], [b[1]], [b[2], b[3]]] : b.map((s) => [s]);
    return flip ? g.reverse() : g;
  } },
  8: { bands: [3, 3, 2, 3], put: (b, n, flip) => { const g = n === 0 ? [[b[0]], [b[1], b[2]]] : b.length === 3 ? [[b[0]], [b[1], b[2]]] : b.map((s) => [s]); return flip !== (n % 2 === 1) ? g.reverse() : g; } },
  4: { bands: [1, 2, 1, 2, 1, 2, 2], put: (b) => b.map((s) => [s]) },
};
const LEAST_WIDE = { 12: 3, 8: 3, 4: 2 };
const LEAD = { 12: 6, 8: 5, 4: 4 };
const WIDEST = { 12: 6, 8: 5, 4: 4 };

const share = (weights, cols, least, widest) => {
  if (weights.length === 1) return [cols];
  const all = weights.reduce((a, b) => a + b, 0);
  const min = Math.min(least, Math.floor(cols / weights.length));
  const w = weights.map((x) => Math.max(min, Math.min(widest, Math.round((x / all) * cols))));
  let off = cols - w.reduce((a, b) => a + b, 0);
  while (off !== 0) {
    // give to, or take from, whoever is furthest from what they should have
    const step = Math.sign(off);
    let best = -1;
    let gap = -Infinity;
    w.forEach((x, i) => { const want = ((weights[i] / all) * cols - x) * step; if ((step > 0 ? x < widest || weights.length * widest < cols : x > min) && want > gap) { gap = want; best = i; } });
    w[best] += step;
    off -= step;
  }
  return w;
};

// A story with no picture and hardly a word cannot fill much room, however important it is.
const filling = (s) => (s.lead?.urlToImage ? 1 : 0.5 + 0.2 * Math.min(1, opening(s.lead || {}).length / 260));

const HEIGHT = { 12: [270, 820], 8: [280, 640], 4: [250, 560] };

// With a height, the bands are stretched or pressed until the sheet is exactly full.
export const layOut = (stories, width, flip = false, tall = 0) => {
  const cols = width >= 1040 ? 12 : width >= 640 ? 8 : 4;
  const plan = PLANS[cols];
  const [low, high] = HEIGHT[cols];
  const each = cols === 12 ? 58000 : cols === 8 ? 48000 : 25000; // so much paper for each unit of importance
  let top = 0;
  let limit = Infinity; // nobody further down gets more than the largest one above, lead aside
  const bands = chunk(stories, plan.bands, cols > 4).map((band, n) => {
    const groups = plan.put(band, n, flip).map((g) => g.filter(Boolean)).filter((g) => g.length);
    const sums = groups.map((g) => g.reduce((a, s) => a + s.weight, 0));
    let wide = share(sums, cols, LEAST_WIDE[cols], WIDEST[cols]);
    if (n === 0 && groups.length > 1) {
      // The lead takes its columns first, and the others share what is left.
      const i = groups.findIndex((g) => g[0] === stories[0]);
      const rest = share(sums.filter((_, k) => k !== i), cols - LEAD[cols], LEAST_WIDE[cols], cols);
      wide = sums.map((_, k) => (k === i ? LEAD[cols] : rest[k > i ? k - 1 : k]));
    }
    const full = Math.max(...groups.map((g, i) => g.reduce((a, s) => a + filling(s) * s.weight, 0) / sums[i]));
    const height = Math.round(full * Math.min(n ? top * 0.9 : Infinity, cols > 4 ? Math.max(low * 0.8, limit / Math.max(...groups.map((g, i) => (wide[i] * Math.max(...g.map((x) => x.weight))) / sums[i]))) : Infinity, Math.max(low, Math.min(high, (sums.reduce((a, b) => a + b, 0) * each) / width), groups.some((g) => g.length > 1) ? low * 1.75 : 0)));
    if (n === 0) top = height;
    limit = (1 / full) * Math.max(...groups.flatMap((g, i) => g.map((x) => (x === stories[0] ? 0 : (wide[i] * height * x.weight) / sums[i])))) || Infinity;
    let at = 1;
    return { height, groups: groups.map((g, i) => { const from = at; at += wide[i]; return { from, cols: wide[i], stories: g.map((s) => ({ story: s, part: s.weight / sums[i] })) }; }) };
  });
  if (tall) {
    const all = bands.reduce((a, b) => a + b.height, 0);
    bands.forEach((b) => { b.height = (b.height * tall) / all; });
  }
  return { cols, bands };
};
