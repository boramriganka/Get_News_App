// Turns content/guides/*.txt into the data modules the site reads.
//
//   # slug | title | category          > one-line promise
//   ## Chapter title
//   ? question   - option   * right option   = why
//   plain paragraphs and ``` code fences
//   ! where people slip      @ what to say in an interview
//   % sort: prompt | bucket | bucket        followed by   item > bucket number > why
//   % order: prompt                         followed by   lines in the right order
//   % walk: prompt | lane | lane            followed by   lane number: what happens
//   % compare: prompt                       followed by   name :: text
//   % lab: ComponentName
//   ^ recall question :: answer
import { createHash } from 'crypto';
import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FROM = join(ROOT, 'content/guides');
const TO = join(ROOT, 'src/explainers/guides');

const id = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cut = (t, mark) => t.split(mark).map((x) => x.trim());

export function parseGuide(text, name) {
  const fail = (line, why) => { throw new Error(`${name}: ${why}: ${line}`); };
  let guide = null;
  let ch = null;
  let play = null;
  let fence = false;
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    if (line.startsWith('```')) { fence = !fence; ch.body += `${line}\n`; continue; }
    if (fence) { ch.body += `${line}\n`; continue; }
    const mark = line.slice(0, 2);
    const rest = line.slice(2).trim();
    if (mark === '# ') {
      const [slug, title, category] = cut(rest, '|');
      guide = { slug, title, category, promise: '', chapters: [] };
    } else if (mark === '> ' && !ch) guide.promise = rest;
    else if (mark === '##') {
      ch = { id: id(rest), title: rest, ask: null, body: '', trap: '', interview: '', play: null, cards: [] };
      guide.chapters.push(ch);
      play = null;
    } else if (mark === '? ') ch.ask = { q: rest, options: [], answer: -1, why: '' };
    else if ((mark === '- ' || mark === '* ') && ch?.ask && !ch.ask.why && !ch.body.trim()) {
      if (mark === '* ') ch.ask.answer = ch.ask.options.length;
      ch.ask.options.push(rest);
    } else if (mark === '= ') ch.ask.why = rest;
    else if (mark === '! ') ch.trap = ch.trap ? `${ch.trap}\n\n${rest}` : rest;
    else if (mark === '@ ') ch.interview = ch.interview ? `${ch.interview}\n\n${rest}` : rest;
    else if (mark === '^ ') { const [q, a] = cut(rest, '::'); if (!a) fail(line, 'card needs ::'); ch.cards.push([q, a]); }
    else if (mark === '% ') {
      const [, type, args] = /^(\w+):\s*(.*)$/.exec(rest) || fail(line, 'bad play');
      const [prompt, ...names] = cut(args, '|');
      play = { type, prompt };
      if (type === 'lab') { play.lab = prompt; delete play.prompt; } else if (type === 'sort') { play.buckets = names; play.items = []; } else if (type === 'walk') { play.lanes = names; play.items = []; } else play.items = [];
      if (ch.play) ch.also = play; else ch.play = play;
      if (type === 'lab') play = null;
    } else if (play && line.trim()) {
      if (play.type === 'sort') {
        const [item, n, why] = cut(line, ' > ');
        if (!play.buckets[n - 1]) fail(line, 'no such bucket');
        play.items.push([item, n - 1, why || '']);
      } else if (play.type === 'walk') {
        const [, n, t] = /^(\d+):\s*(.*)$/.exec(line) || fail(line, 'walk needs "1: text"');
        if (!play.lanes[n - 1]) fail(line, 'no such lane');
        play.items.push([n - 1, t]);
      } else if (play.type === 'compare') {
        const pair = cut(line, '::');
        if (pair.length !== 2) fail(line, 'compare needs ::');
        play.items.push(pair);
      } else play.items.push(line.trim());
    } else if (play) play = null;
    else if (ch) ch.body += `${line}\n`;
  }
  guide.chapters.forEach((c) => {
    c.body = c.body.trim();
    if (c.ask && (c.ask.answer < 0 || !c.ask.why)) fail(c.title, 'question without an answer or a reason');
    // Spread the right answers over the positions, so that guessing means thinking.
    const { ask } = c;
    const to = createHash('sha1').update(`${guide.slug}/${c.id}`).digest().readUInt32BE(0) % ask.options.length;
    [ask.options[to], ask.options[ask.answer]] = [ask.options[ask.answer], ask.options[to]];
    ask.answer = to;
  });
  return guide;
}

// What someone might type to find a chapter: the names in `code`, once each.
const names = (c) => [...new Set([...`${c.ask.q} ${c.body} ${c.trap} ${c.interview}`.replace(/```[\s\S]*?```/g, '').matchAll(/`([^`]{2,40})`/g)]
  .flatMap(([, code]) => code.match(/[A-Za-z][\w-]{2,}/g) || []))].slice(0, 24).join(' ');

const words = (g) => g.chapters.map((c) => [c.title, c.ask?.q, c.ask?.why, c.body, c.trap, c.interview].join(' ')).join(' ').split(/\s+/).length;

const metas = readdirSync(FROM).filter((f) => f.endsWith('.txt')).sort().map((f) => {
  const name = f.replace(/^\d+-/, '').replace('.txt', '');
  const guide = parseGuide(readFileSync(join(FROM, f), 'utf8'), f);
  writeFileSync(join(TO, `${name}.js`), `/* eslint-disable no-template-curly-in-string */\n// Generated from content/guides/${f} by scripts/build-guides.mjs. Edit that file.\nconst guide = ${JSON.stringify(guide, null, 2)};\n\nexport default guide;\n`);
  return { name, slug: guide.slug, title: guide.title, promise: guide.promise, category: guide.category, chapterCount: guide.chapters.length, chapterList: guide.chapters.map((c) => ({ id: c.id, title: c.title, ask: c.ask.q.replace(/`/g, ''), names: names(c), labs: [c.play?.lab, c.also?.lab].filter(Boolean) })), readingTime: Math.round(words(guide) / 200) };
});

writeFileSync(join(TO, 'index.js'), `// Generated by scripts/build-guides.mjs. The chapters themselves load on demand.
export const GUIDES = ${JSON.stringify(metas.map(({ name, ...m }) => ({ ...m, kind: 'guide', publishedAt: '2026-12-24', featured: false, sections: [] })), null, 2)};

export const loadGuide = {
${metas.map((m) => `  '${m.slug}': () => import(/* webpackChunkName: "guide-${m.name}" */ './${m.name}'),`).join('\n')}
};
`);
writeFileSync(join(TO, 'all.js'), `// Generated by scripts/build-guides.mjs. Every guide in full, for the static pages and the tests.
${metas.map((m) => `import ${m.name} from './${m.name}';`).join('\n')}

const guides = [${metas.map((m) => m.name).join(', ')}];

export default guides;
`);
console.log(`[guides] ${metas.length} guides, ${metas.reduce((n, m) => n + m.chapterCount, 0)} chapters, ${metas.map((m) => `${m.name} ${m.readingTime} min`).join(', ')}`);
