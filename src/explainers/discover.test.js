import allExplainers from './index';
import { PLACES, QUESTIONS, helpsToKnow, near, related, searchPieces } from './discover';

const top = (q, n = 3) => searchPieces(q).slice(0, n).map((r) => r.route);
const hit = (q, part, n) => expect([q, top(q, n).some((r) => r.includes(part))]).toEqual([q, true]);

it('finds things the way people ask for them', () => {
  hit('why do i see the same post twice', 'why-feeds-repeat-posts');
  hit('usememo', 'where-to-keep-state');
  hit('pomodoro', 'timer', 1);
  hit('event loop', 'event-loop', 2);
  hit('idempotency key', 'pressing-buy-twice', 1);
  hit('backpressure', 'backpressure', 1);
  hit('google docs', 'document', 5);
  hit('streams', 'backpressure', 3);
  hit('race condition', 'search-results', 1);
  hit('crdt', 'document', 5);
  hit('pinterest', 'masonry', 1);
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
  const slug = route.replace('/explained/', '');
  return allExplainers.some((e) => e.slug === slug);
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

it('every technical term leads to something', () => {
  ['crdt', 'p99', 'mcp', 'websocket', 'libuv', 'virtualization', 'idempotency', 'lora', 'rag', 'lcp', 'backpressure', 'pomodoro']
    .forEach((t) => expect([t, searchPieces(t).length > 0]).toEqual([t, true]));
  expect(() => searchPieces('constructor toString __proto__')).not.toThrow();
});

it('every place a term points at exists', () => {
  PLACES.forEach((p) => expect([p, exists(`/explained/${p}`)]).toEqual([p, true]));
});
