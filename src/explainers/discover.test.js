import allExplainers from './index';
import guides from './guides/all';
import { PLACES, QUESTIONS, fullerVersion, helpsToKnow, near, related, searchPieces } from './discover';

const top = (q, n = 3) => searchPieces(q).slice(0, n).map((r) => r.route);
const hit = (q, part, n) => expect([q, top(q, n).some((r) => r.includes(part))]).toEqual([q, true]);

it('finds things the way people ask for them', () => {
  hit('why do i see the same post twice', 'why-feeds-repeat-posts');
  hit('usememo', 'react-from-the-inside#memo');
  hit('useLayoutEffect', '#before-paint');
  hit('event loop', 'event-loop', 2);
  hit('idempotency key', 'pressing-buy-twice', 1);
  hit('memory leak', 'leak', 4);
  hit('google docs', 'document', 5);
  hit('ssr', '#where-the-page-is-built', 2);
  hit('modal behind other element', 'escaping-the-box', 1);
  hit('crdt', 'document', 5);
  hit('pinterest', 'picture', 4);
  hit('chatgpt', 'how-chatgpt-works', 1);
  hit('fine tuning', 'fine-tuning', 1);
});

it('forgives typing mistakes', () => {
  hit('closurs', 'closures', 3);
  hit('attenton', 'attention', 3);
  hit('raect hooks', 'react', 8);
  expect(near('teh', 'the')).toBe(false); // too short to guess
  expect(near('recat', 'react')).toBe(true);
});

it('returns nothing for nonsense and copes with odd input', () => {
  ['', '   ', '???', 'zzqqxxyy', '(((', '\\'].forEach((q) => expect(searchPieces(q)).toEqual([]));
  expect(searchPieces('how does the').length).toBeLessThanOrEqual(8);
});

const exists = (route) => {
  const [slug, id] = route.replace('/explained/', '').split('#');
  if (!allExplainers.some((e) => e.slug === slug)) return false;
  return !id || guides.find((g) => g.slug === slug).chapters.some((c) => c.id === id);
};

it('every suggested question and every suggestion leads somewhere real', () => {
  QUESTIONS.forEach(([, route]) => expect([route, exists(route)]).toEqual([route, true]));
  allExplainers.forEach((e) => {
    const picks = related(e);
    expect([e.slug, picks.length]).toEqual([e.slug, 3]);
    expect(new Set(picks.map((p) => p.piece.slug)).size).toBe(3);
    picks.forEach((p) => {
      expect(p.piece.slug).not.toBe(e.slug);
      expect(p.why.length).toBeGreaterThan(5);
      expect([p.to, exists(p.to)]).toEqual([p.to, true]);
    });
    helpsToKnow(e).forEach((x) => expect(x.slug).not.toBe(e.slug));
  });
});

it('a short piece knows the chapter that goes deeper', () => {
  const f = fullerVersion(allExplainers.find((e) => e.slug === 'node-thread-pool'));
  expect(f.guide.category).toBe('node');
  expect(f.chapter.labs).toContain('PoolLab');
});

it('every technical term leads to something', () => {
  ['ssr', 'crdt', 'p99', 'mcp', 'xss', 'dns', 'hoc', 'throttle', 'epoll', 'seo', 'offline', 'constructor', 'cluster', 'websocket', 'optimistic', 'sigterm', 'z-index', 'lcp', 'forms', 'a11y', 'backpressure']
    .filter((t) => t !== 'constructor')
    .forEach((t) => expect([t, searchPieces(t).length > 0]).toEqual([t, true]));
  expect(() => searchPieces('constructor toString __proto__')).not.toThrow();
});

it('every place a term points at exists', () => {
  const ids = guides.flatMap((g) => g.chapters.map((c) => `#${c.id}`));
  PLACES.forEach((p) => expect([p, p[0] === '#' ? ids.some((id) => id.startsWith(p)) : exists(`/explained/${p}`)]).toEqual([p, true]));
});
