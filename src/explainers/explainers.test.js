import fs from 'fs';
import path from 'path';
import allExplainers from './index';
import { getCategory } from './categories';
import { START_HERE } from './homeCopy';
import { INTERACTIVES } from '../components/explainers/interactives';
import { PALETTE_PIECES } from '../components/explainers/story/PalettePieces';
import { PIECES } from '../components/explainers/story/Pieces';
import { parseBlocks } from '../utils/richText';

const KNOWN_INTERACTIVE_IDS = Object.keys(INTERACTIVES);

const MODE_BEARING_TYPES = new Set(['analogy', 'why', 'howItWorks', 'example', 'confusion', 'takeaway']);
const REQUIRED_SECTIONS = ['what', 'howItWorks', 'example', 'confusion', 'takeaway'];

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
    if (e.kind !== 'story') expect(e.sections.length).toBeGreaterThan(0);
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
      // minimum 20 chars per mode to ensure real content
      expect(section.content.simple.length).toBeGreaterThan(20);
      expect(section.content.dev.length).toBeGreaterThan(20);
      expect(section.content.interview.length).toBeGreaterThan(20);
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

it('a demo comes straight after the opening, and nothing promises one that is not there', () => {
  for (const e of allExplainers.filter((x) => !x.kind)) {
    expect([e.slug, e.sections.findIndex((s) => s.type === 'visual')]).toEqual([e.slug, e.interactiveId ? 1 : -1]);
    if (!e.interactiveId) expect([e.slug, /\b(the|this) demo\b/i.test(JSON.stringify(e.sections))]).toEqual([e.slug, false]);
  }
});

it('a first-time reader can finish it: no level of an explainer runs past 400 words', () => {
  for (const e of allExplainers.filter((x) => x.kind !== 'story')) {
    ['simple', 'dev', 'interview'].forEach((d) => {
      const words = e.sections.filter((s) => s.type !== 'deeperDive').map(({ content }) => (typeof content === 'string' ? content : content?.[d] || '')).join(' ').split(/\s+/).length;
      expect([e.slug, d, words <= 400 || words]).toEqual([e.slug, d, true]);
    });
  }
});

const storyTexts = (s) => [...s.opening, ...s.scenes.flatMap((x) => [...x.say, ...(x.then || []), ...(x.under || [])]), ...s.ending.say, s.ending.then];

const textsOf = (e) => e.kind === 'story' ? storyTexts(e) : e.sections.flatMap(({ content }) =>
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

it('a story has its pictures, not too many words before each piece, and pieces that exist', () => {
  allExplainers.filter((e) => e.kind === 'story').forEach((e) => {
    expect(findDashes(e, e.slug)).toEqual([]);
    // Somebody who has never heard of the project has to get to the end.
    expect([e.slug, [...e.opening, ...e.scenes.flatMap((s) => [...s.say, ...(s.then || [])])].join(' ').split(/\s+/).length <= 1000]).toEqual([e.slug, true]);
    e.scenes.forEach((s) => {
      expect([s.id, !s.piece || s.say.join(' ').split(/\s+/).length <= 70]).toEqual([s.id, true]);
      if (s.image) expect(fs.existsSync(path.join(__dirname, '../../public', s.image.src))).toBe(true);
      if (s.piece) expect([s.piece, !!{ ...PIECES, ...PALETTE_PIECES }[s.piece]]).toEqual([s.piece, true]);
    });
  });
});
