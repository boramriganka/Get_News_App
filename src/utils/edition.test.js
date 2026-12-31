import { ago, headline, importance, layOut, makeEdition, opening } from './edition';

const NOW = Date.parse('2026-12-31T09:00:00Z');
const cats = ['general', 'business', 'technology', 'science', 'health', 'entertainment', 'sports'];
const words = 'harbour bridge council winter orchard lantern copper glacier violin market pepper falcon marble saddle thunder ribbon canyon velvet beacon turbine meadow pocket anchor walnut'.split(' ');
const feed = (seed = 1, each = 16) => {
  let s = seed;
  const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const title = () => Array.from({ length: 7 }, () => words[Math.floor(r() * words.length)]).join(' ');
  const out = [];
  cats.forEach((category) => Array.from({ length: each }).forEach((_, rank) => {
    const t = title();
    const copies = r() < 0.2 ? 1 + Math.floor(r() * 5) : 1;
    for (let k = 0; k < copies; k += 1) out.push({ _id: `${category}${rank}-${k}`, url: `u/${category}/${rank}/${k}`, title: t, source: { name: `Paper ${Math.floor(r() * 90)}-${k}` }, category, rank, publishedAt: new Date(NOW - r() * 40 * 3600000).toISOString(), urlToImage: r() < 0.7 ? 'x.jpg' : null, description: t });
  }));
  return out;
};

it('more papers, a higher place and a later hour each make a story more important', () => {
  const base = { lead: { category: 'general', rank: 5, publishedAt: new Date(NOW - 5 * 3600000) }, papers: 2 };
  const at = (lead, papers = 2) => importance({ lead: { ...base.lead, ...lead }, papers }, NOW);
  expect(at({}, 5)).toBeGreaterThan(at({}));
  expect(at({ rank: 0 })).toBeGreaterThan(at({}));
  expect(at({ publishedAt: new Date(NOW) })).toBeGreaterThan(at({}));
});

it('prints every story once, in whatever order the feed comes', () => {
  const list = feed(7);
  const pages = makeEdition(list, NOW);
  const ids = pages.flatMap((p) => p.stories.map((s) => s.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(pages[0].stories).toHaveLength(13);
  expect(pages.length).toBeGreaterThan(4);
  const again = makeEdition([...list].reverse(), NOW);
  expect(again[0].stories.map((s) => s.papers).sort()).toEqual(pages[0].stories.map((s) => s.papers).sort());
});

it('fills every band to the edge, and gives the most room to the most important', () => {
  for (let seed = 1; seed < 40; seed += 1) {
    makeEdition(feed(seed), NOW).forEach((page, n) => [1300, 1050, 800, 640, 360].forEach((width) => {
      const { cols, bands } = layOut(page.stories, width, n % 2 === 1);
      const area = {};
      bands.forEach((b) => {
        expect(b.groups.reduce((a, g) => a + g.cols, 0)).toBe(cols);
        b.groups.forEach((g) => { expect(g.cols).toBeGreaterThanOrEqual(2); g.stories.forEach(({ story, part }) => { area[story.id] = g.cols * b.height * part; }); });
      });
      expect(Object.keys(area)).toHaveLength(page.stories.length);
      const [first, ...rest] = page.stories.map((s) => area[s.id]);
      expect(first).toBeGreaterThan(Math.max(...rest));
      if (cols > 4 && rest.length > 6) expect(rest.slice(0, 3).reduce((a, b) => a + b, 0) * 1.2).toBeGreaterThan(rest.slice(-3).reduce((a, b) => a + b, 0));
    }));
  }
});

it('copes with a thin day', () => {
  expect(makeEdition([], NOW)).toEqual([]);
  expect(makeEdition(null, NOW)).toEqual([]);
  [1, 2, 3, 4, 5, 6].forEach((n) => { const p = makeEdition(feed(3).filter((a) => a.category === 'general').slice(0, n), NOW); [1300, 800, 360].forEach((w) => layOut(p[0].stories, w).bands.forEach((b) => expect(b.groups.reduce((a, g) => a + g.cols, 0)).toBe(w > 1000 ? 12 : w > 700 ? 8 : 4))); });
});

it('prints a headline once, though two papers have it', () => {
  const a = (name, url) => ({ _id: url, url, title: `Snow falls - ${name}`, source: { name }, category: 'general', rank: 1, publishedAt: new Date(NOW) });
  const [page] = makeEdition([a('North', 'n'), a('South', 's'), a('North', 'n2')], NOW);
  expect(page.stories).toHaveLength(1);
  expect(page.stories[0]).toMatchObject({ papers: 2 });
  expect(page.stories[0].others).toHaveLength(2);
});

it('cleans up what the feed sends', () => {
  expect(headline({ title: 'Rain stops - for now - The Wire', source: { name: 'The Wire' } })).toBe('Rain stops - for now');
  expect(opening({ description: 'It rained.', content: 'Streets were wet. [+120 chars]' })).toBe('It rained. Streets were wet.');
  expect(opening({ description: 'Ravi&#x27;s <b>boat</b> &amp; oars &bogus;' })).toBe("Ravi's boat & oars &bogus;");
  expect(ago(NOW - 90 * 60000, NOW)).toBe('2 hours ago');
  expect(ago('nonsense', NOW)).toBe('');
});
