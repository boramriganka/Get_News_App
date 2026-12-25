import fs from 'fs';
import path from 'path';
import allExplainers from './index';
import { getCategory } from './categories';
import { START_HERE } from './homeCopy';
import { INTERACTIVES } from '../components/explainers/interactives';
import guides from './guides/all';
import { GUIDES, loadGuide } from './guides';
import { PIECES } from '../components/explainers/story/Pieces';
import { KITE_PIECES } from '../components/explainers/story/KitePieces';
import { LIST_PIECES } from '../components/explainers/story/ListPieces';
import { parseBlocks } from '../utils/richText';

const KNOWN_INTERACTIVE_IDS = Object.keys(INTERACTIVES);

const MODE_BEARING_TYPES = new Set(['analogy', 'why', 'howItWorks', 'example', 'confusion', 'takeaway']);
const REQUIRED_SECTIONS = ['what', 'analogy', 'why', 'howItWorks', 'visual', 'example', 'confusion', 'takeaway'];

// Recursively finds em dashes (U+2014) and en dashes (U+2013) in any value
const findDashes = (value, path = '') => {
  const issues = [];
  if (typeof value === 'string') {
    if (value.includes('—')) issues.push(`em dash at ${path}`);
    if (value.includes('–')) issues.push(`en dash at ${path}`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => issues.push(...findDashes(v, `${path}[${i}]`)));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([k, v]) => issues.push(...findDashes(v, `${path}.${k}`)));
  }
  return issues;
};

it('all explainers have required fields', () => {
  for (const e of allExplainers) {
    expect(typeof e.slug).toBe('string');
    expect(typeof e.title).toBe('string');
    expect(typeof e.promise).toBe('string');
    expect(typeof e.category).toBe('string');
    expect(typeof e.readingTime).toBe('number');
    expect(Array.isArray(e.sections)).toBe(true);
    if (!['guide', 'story'].includes(e.kind)) expect(e.sections.length).toBeGreaterThan(0);
  }
});

it('all explainers have the required section types', () => {
  for (const e of allExplainers.filter((x) => !x.kind)) {
    const types = e.sections.map((s) => s.type);
    for (const required of REQUIRED_SECTIONS) {
      expect(types).toContain(required);
    }
  }
});

it('all mode-bearing sections have simple, dev, and interview variants', () => {
  for (const e of allExplainers) {
    for (const section of e.sections) {
      if (!MODE_BEARING_TYPES.has(section.type)) continue;
      expect(typeof section.content).toBe('object');
      expect(typeof section.content.simple).toBe('string');
      expect(typeof section.content.dev).toBe('string');
      expect(typeof section.content.interview).toBe('string');
      // minimum 50 chars per mode to ensure real content
      expect(section.content.simple.length).toBeGreaterThan(50);
      expect(section.content.dev.length).toBeGreaterThan(50);
      expect(section.content.interview.length).toBeGreaterThan(50);
    }
  }
});

it('all explainer interactiveIds are registered', () => {
  for (const e of allExplainers) {
    if (e.interactiveId) {
      expect(KNOWN_INTERACTIVE_IDS).toContain(e.interactiveId);
    }
  }
});

it('no explainer content contains em dashes or en dashes', () => {
  for (const e of allExplainers) {
    const issues = findDashes(e, e.slug);
    if (issues.length > 0) {
      throw new Error(`Dash characters found in ${e.slug}:\n${issues.join('\n')}`);
    }
  }
});

it('all explainers have a visual section', () => {
  for (const e of allExplainers.filter((x) => !x.kind)) {
    const hasVisual = e.sections.some((s) => s.type === 'visual');
    expect(hasVisual).toBe(true);
  }
});

const guideTexts = (g) => g.chapters.flatMap((c) => [
  c.body, c.trap, c.interview, ...(c.ask ? [c.ask.q, c.ask.why, ...c.ask.options] : []),
  ...c.cards.flat(), ...(c.play?.items || []).flat().filter((x) => typeof x === 'string'),
]).filter(Boolean);

const storyTexts = (s) => [...s.opening, ...s.scenes.flatMap((x) => [...x.say, ...(x.then || []), ...(x.under || []), ...(x.more || []).flat()]), ...s.ending.say, s.ending.then, ...(s.ending.after || [])];

const textsOf = (e) => e.kind === 'story' ? storyTexts(e) : e.kind === 'guide' ? guideTexts(guides.find((g) => g.slug === e.slug)) : e.sections.flatMap(({ content }) =>
  (typeof content === 'string' ? [content] : Object.values(content || {})));

it('every internal link and homepage pick points at a published piece', () => {
  const slugs = new Set(allExplainers.map((e) => e.slug));
  START_HERE.forEach((slug) => expect(slugs).toContain(slug));
  for (const e of allExplainers) {
    expect(getCategory(e.category)).not.toBeNull();
    textsOf(e).flatMap(parseBlocks).flatMap((b) => b.parts || []).filter((p) => p.href).forEach(({ href }) => {
      expect([...slugs].map((s) => `/explained/${s}`)).toContain(href);
      expect(href).not.toBe(`/explained/${e.slug}`);
    });
  }
});

it('has no find-and-replace dashes or unbalanced markup left in the text', () => {
  for (const e of allExplainers) {
    for (const text of [e.title, e.promise, ...textsOf(e)]) {
      expect(text).not.toMatch(/ {2}- {2}/);
      expect((text.match(/`/g) || []).length % 2).toBe(0);
    }
  }
});

it('every unpublished piece has a written reason', () => {
  const dir = path.join(__dirname, 'posts');
  const index = fs.readFileSync(path.join(__dirname, 'index.js'), 'utf8');
  const notes = fs.readFileSync(path.join(__dirname, '../../docs/EDITORIAL.md'), 'utf8');
  fs.readdirSync(dir).filter((f) => !index.includes(`./posts/${f.replace('.js', '')}'`))
    .forEach((f) => expect(notes).toContain(f));
});

it('papers name their source, link to the original and say what to doubt', () => {
  const papers = allExplainers.filter((e) => e.kind === 'paper');
  expect(papers.length).toBeGreaterThan(0);
  for (const e of papers) {
    expect(e.source).toMatch(/, \d{4}$/);
    const types = e.sections.map((s) => s.type);
    ['what', 'howItWorks', 'pipeline', 'numbers', 'confusion', 'takeaway', 'deeperDive'].forEach((t) => expect(types).toContain(t));
    expect(e.sections.find((s) => s.type === 'deeperDive').links[0].url).toMatch(/^https:/);
  }
});

it('every guide chapter teaches, asks, gives something to do and something to remember', () => {
  expect(GUIDES.map((g) => g.slug).sort()).toEqual(guides.map((g) => g.slug).sort());
  for (const g of guides) {
    expect(typeof loadGuide[g.slug]).toBe('function');
    expect(new Set(g.chapters.map((c) => c.id)).size).toBe(g.chapters.length);
    expect(findDashes(g, g.slug)).toEqual([]);
    for (const c of g.chapters) {
      const where = `${g.slug} / ${c.title}`;
      expect([where, c.body.split(/\s+/).length > 150]).toEqual([where, true]);
      expect([where, c.ask.options.length >= 2 && c.ask.answer < c.ask.options.length]).toEqual([where, true]);
      expect([where, !!c.play, !!c.trap, !!c.interview, c.cards.length >= 2]).toEqual([where, true, true, true, true]);
      if (c.play.type === 'lab') expect(KNOWN_INTERACTIVE_IDS).toContain(c.play.lab);
      else expect([where, c.play.items.length >= (c.play.type === 'compare' ? 2 : 3)]).toEqual([where, true]);
      if (c.play.type === 'sort') expect([where, new Set(c.play.items.map(([, b]) => b)).size]).toEqual([where, c.play.buckets.length]);
    }
  }
});

it('right answers are not always in the same place', () => {
  const at = [0, 0, 0];
  guides.flatMap((g) => g.chapters).forEach((c) => { at[c.ask.answer] += 1; });
  at.forEach((n) => expect(n).toBeGreaterThan(15));
});

it('guides are built from the current text files', () => {
  const dir = path.join(__dirname, '../../content/guides');
  const written = fs.readdirSync(dir).map((f) => /^# ([^|]+?) \|/.exec(fs.readFileSync(path.join(dir, f), 'utf8'))[1]);
  expect(written.sort()).toEqual(guides.map((g) => g.slug).sort());
  for (const f of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    const guide = guides.find((g) => text.startsWith(`# ${g.slug} |`));
    expect((text.match(/^## /gm) || []).length).toBe(guide.chapters.length);
    guide.chapters.forEach((c) => expect(text).toContain(c.body.slice(-60)));
  }
});

it('a story has its pictures, short words before each piece, and pieces that exist', () => {
  allExplainers.filter((e) => e.kind === 'story').forEach((e) => {
    expect(findDashes(e, e.slug)).toEqual([]);
    e.scenes.forEach((s) => {
      expect([s.id, s.say.join(' ').split(/\s+/).length <= 125]).toEqual([s.id, true]);
      if (s.image) expect(fs.existsSync(path.join(__dirname, '../../public', s.image.src))).toBe(true);
      if (s.piece) expect([s.piece, !!{ ...PIECES, ...LIST_PIECES, ...KITE_PIECES }[s.piece]]).toEqual([s.piece, true]);
    });
  });
});
