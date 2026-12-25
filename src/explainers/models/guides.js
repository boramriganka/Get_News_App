// The arithmetic behind the demos in the long guides.

/* ---------- Greeting a server ---------- */
// Round trips before the reply: one for TCP, one for TLS 1.3, one for the request.
export const callTimes = (calls, rtt, reuse) => Array.from({ length: calls }, (_, i) => {
  const greet = reuse && i > 0 ? 0 : 2 * rtt;
  return { greet, ask: rtt, total: greet + rtt };
});

/* ---------- What is still in memory ---------- */
export const HOLDERS = {
  nothing: { keeps: () => 0, chain: [] },
  'a cache with no limit': { keeps: (n) => n, chain: ['global', 'cache (Map)', 'request'] },
  'a cache of 100': { keeps: (n) => Math.min(n, 100), chain: ['global', 'cache (Map, 100 at most)', 'request'] },
  'a listener each time': { keeps: (n) => n, chain: ['global', 'process', 'listeners (Array)', 'closure', 'request'] },
};
export const heapRounds = (holder, rounds, perRound = 50) =>
  Array.from({ length: rounds }, (_, i) => HOLDERS[holder].keeps((i + 1) * perRound));

/* ---------- Giving up, and stopping ---------- */
export const giveUp = ({ patience, query, tries, signal }) => {
  const runs = Array.from({ length: tries }, (_, i) => {
    const start = i * patience;
    return { start, seen: Math.min(patience, query), end: start + (signal ? Math.min(patience, query) : query) };
  });
  const ok = query <= patience;
  const used = ok ? runs.slice(0, 1) : runs;
  const busiest = Math.max(...used.map((r) => used.filter((o) => o.start <= r.start && o.end > r.start).length));
  return { runs: used, ok, waited: ok ? query : tries * patience, worked: used.reduce((n, r) => n + r.end - r.start, 0), busiest };
};

/* ---------- Clicking into line ---------- */
const lines = (start, size) => [start, start + size / 2, start + size];
export const snapAxis = (start, size, others, limit) => {
  let best = null;
  lines(start, size).forEach((mine) => others.forEach(([s, l]) => lines(s, l).forEach((theirs) => {
    const move = theirs - mine;
    if (Math.abs(move) <= limit && (!best || Math.abs(move) < Math.abs(best.move))) best = { move, at: theirs };
  })));
  return best;
};
export const snap = (box, others, limit) => {
  const x = snapAxis(box.x, box.w, others.map((o) => [o.x, o.w]), limit);
  const y = snapAxis(box.y, box.h, others.map((o) => [o.y, o.h]), limit);
  return { x: box.x + (x ? x.move : 0), y: box.y + (y ? y.move : 0), guideX: x ? x.at : null, guideY: y ? y.at : null };
};

/* ---------- When can I see it, when can I use it ---------- */
export const LINES = { slow: { rtt: 300, kbps: 1600 }, ordinary: { rtt: 100, kbps: 9000 }, quick: { rtt: 30, kbps: 50000 } };
export const pageTimes = ({ line, js, where }) => {
  const { rtt, kbps } = LINES[line];
  const load = (kb) => (kb * 8 * 1000) / kbps;
  const run = js * 1.5;
  const data = 120;
  const first = rtt + (where === 'server' ? data : 0) + load(where === 'browser' ? 2 : 25);
  const usable = first + rtt + load(js) + run + (where === 'browser' ? rtt + data : 0);
  return { see: Math.round(where === 'browser' ? usable : first), use: Math.round(usable) };
};

/* ---------- Text from strangers ---------- */
const ALLOWED = new Set(['B', 'I', 'EM', 'STRONG', 'P', 'BR', 'A', 'CODE']);
export const safeLink = (href) => {
  try { return ['http:', 'https:', 'mailto:'].includes(new URL(href, 'https://example.com').protocol); } catch { return false; }
};
// Parsed without being shown, so nothing in it can run. For the demo only: a
// real site should use a maintained library.
export const inspectHtml = (html) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const dangers = [];
  doc.querySelectorAll('*').forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (['script', 'iframe', 'object', 'embed'].includes(tag)) dangers.push(`<${tag}> would be loaded or run`);
    [...el.attributes].forEach(({ name, value }) => {
      if (name.startsWith('on')) dangers.push(`${name} on <${tag}> would run: ${value}`);
      if (['href', 'src'].includes(name) && !safeLink(value)) dangers.push(`${name} would run: ${value}`);
    });
  });
  const clean = (node) => [...node.childNodes].flatMap((n) => {
    if (n.nodeType === 3) return [n.textContent];
    if (n.nodeType !== 1 || ['SCRIPT', 'STYLE'].includes(n.tagName)) return [];
    const children = clean(n);
    if (!ALLOWED.has(n.tagName)) return children;
    const href = n.tagName === 'A' ? n.getAttribute('href') : null;
    return [{ tag: n.tagName.toLowerCase(), href: href && safeLink(href) ? href : null, children }];
  });
  return { dangers, clean: clean(doc.body) };
};
