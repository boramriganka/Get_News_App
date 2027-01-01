// Finding things: search over every piece, and the
// suggestions shown inside an article. Pure functions, so they can be tested.
import allExplainers, { getBySlug, getByCategory } from './index';
import { getCategory } from './categories';
import { parseBlocks } from '../utils/richText';

/* ---------- Search ---------- */

const FILLER = new Set(('a an and are as at be but by can did do does for from get how i in is it its me my of on or so '
  + 'that the then there this to was what when where which who why will with you your explain meaning').split(' '));

// Technical names people type, and the pieces that answer them. Our
// titles are plain on purpose, so the jargon has to lead somewhere from here.
const MEANS = Object.entries({
  'how-chatgpt-works tokens-and-next-word-prediction': 'llm llms gpt chatgpt openai gemini',
  'tokenization-deep-dive': 'tokens token tokenizer bpe',
  'attention-and-transformers': 'transformer transformers attention',
  'ai-agents-and-tools agent-safety': 'agent agents mcp',
  'agent-safety': 'injection jailbreak guardrails',
  'rag-retrieval-augmented-generation fixing-retrieval': 'rag retrieval embeddings embedding vector vectors chunking',
  'fine-tuning-and-lora': 'finetuning finetune finetuned lora qlora',
  'evals-and-llm-judges': 'eval evals evaluation judge',
  'kv-cache-and-batching': 'inference vllm batching',
  'editing-the-same-document': 'ot crdt crdts collaborative collaboration gdocs multiplayer websocket websockets sse polling realtime docs',
  'dragging-on-a-canvas': 'canvas excalidraw whiteboard miro',
  'why-feeds-repeat-posts': 'pagination paging cursor offset',
  'long-lists': 'virtualization virtualisation virtualized virtualised windowing infinite',
  'masonry-layout': 'masonry pinterest',
  'pressing-buy-twice': 'idempotency idempotent retry retries duplicate',
  'react-re-renders-visualized': 'rerender rerenders rerendering re-render',
  'where-to-keep-state': 'memoization memoize memo usememo usecallback',
  'search-results-out-of-order': 'race races',
  'node-thread-pool': 'threadpool libuv',
  'averages-hide-slow-pages': 'latency p99 p95 percentile percentiles',
  'backpressure text-cut-in-half': 'highwatermark drain stream streams',
  'core-web-vitals': 'lcp inp cls lighthouse',
  'custom-color-palette-case-study': 'oklch hsl contrast wcag palette customcolors brand colour color blindness tokens',
  'a-timer-with-somebody-in-it': 'pomodoro timer timers focus dearmemory webgl shader animation storytelling',
  'color-systems-for-developers': 'colour colours palette',
}).flatMap(([places, terms]) => terms.split(' ').map((t) => [t, places.split(' ')]))
  .reduce((map, [t, places]) => ({ ...map, [t]: [...(map[t] || []), ...places] }), {});

export const PLACES = [...new Set(Object.values(MEANS).flat())];

const isMeant = (item, w) => (Object.hasOwn(MEANS, w) ? MEANS[w] : [])
  .some((place) => item.route === `/explained/${place}`);

const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f`]/g, '');
const split = (t) => plain(t).split(/[^a-z0-9.+#-]+/).map((w) => w.replace(/^[.-]+|[.-]+$/g, '')).filter(Boolean);

const entry = (type, title, sub, route, names, body, extra) => ({
  type, title, excerpt: sub, route, id: route,
  titleWords: split(title), nameWords: split(names), bodyWords: new Set(split(body)), ...extra,
});

const textsOf = (e) => (e.kind === 'story' ? e.scenes.flatMap((x) => [x.title, ...x.say, ...(x.then || []), x.under?.[1] || '']) : e.sections.flatMap(({ content }) => (typeof content === 'string' ? [content] : Object.values(content || {}))));

let built = null;
const index = () => {
  if (built) return built;
  built = allExplainers.map((e) => {
    const topic = getCategory(e.category)?.short || '';
    return entry('explainer', e.title, e.promise, `/explained/${e.slug}`, `${e.slug.replace(/-/g, ' ')} ${topic}`, `${e.promise} ${textsOf(e).join(' ')}`, { where: `${topic}, ${e.readingTime} min` });
  });
  return built;
};

// One slip allowed in a word of four letters or more, two in a long one.
export const near = (a, b) => {
  const max = a.length < 4 ? 0 : a.length < 8 ? 1 : 2;
  if (!max || Math.abs(a.length - b.length) > max) return false;
  let before = Array.from({ length: b.length + 1 }, (_, i) => i);
  let older = null;
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(before[j] + 1, row[j - 1] + 1, before[j - 1] + (same ? 0 : 1));
      if (older && i > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    older = before;
    before = row;
  }
  return before[b.length] <= max;
};

const wordScore = (item, w) => {
  if (item.titleWords.includes(w)) return 10;
  if (item.nameWords.includes(w)) return 9;
  if (w.length > 2 && item.titleWords.some((t) => t.startsWith(w))) return 7;
  if (w.length > 2 && item.nameWords.some((t) => t.startsWith(w))) return 6;
  if (item.bodyWords.has(w)) return 3;
  return 0;
};

const looseScore = (item, w) => {
  if (item.titleWords.some((t) => near(w, t))) return 4;
  if (item.nameWords.some((t) => near(w, t))) return 3;
  return 0;
};

export const searchPieces = (query, limit = 8) => {
  const all = split(query);
  const words = all.filter((w) => !FILLER.has(w));
  const wanted = words.length ? words : all;
  if (!wanted.length) return [];

  const rank = (loose) => index().map((item) => {
    let score = 0;
    let missed = 0;
    let meant = false;
    wanted.forEach((w) => {
      const known = isMeant(item, w);
      meant = meant || known;
      const s = known ? 13 : wordScore(item, w) || (loose ? looseScore(item, w) : 0);
      if (s) score += s; else missed += 1;
    });
    if (missed > (meant ? wanted.length - 1 : wanted.length > 2 ? 1 : 0)) return null;
    return { item, score: score - missed * 5 };
  }).filter((r) => r && r.score > 0).sort((a, b) => b.score - a.score);

  const exact = rank(false);
  const found = exact.length ? exact : rank(true);
  return found.slice(0, limit).map(({ item }) => item);
};

// Real questions, each leading straight to its answer.
export const QUESTIONS = [
  ['Why do I see the same post twice?', '/explained/why-feeds-repeat-posts'],
  ['What happens if I press Buy twice?', '/explained/pressing-buy-twice'],
  ['How does ChatGPT write a sentence?', '/explained/how-chatgpt-works'],
  ['Why does search show the wrong results?', '/explained/search-results-out-of-order'],
  ['How can two people type in one document?', '/explained/editing-the-same-document'],
  ['Why does my server get slow at reading files?', '/explained/node-thread-pool'],
];

/* ---------- Suggestions inside an article ---------- */

const linksIn = (texts) => [...new Set(texts.flatMap(parseBlocks).flatMap((b) => b.parts || [])
  .filter((p) => p.href?.startsWith('/explained/')).map((p) => p.href.slice(11).split('#')[0]))];

const linksOf = (e) => linksIn(textsOf(e));

// Things worth knowing before you start, chosen by hand.
const BEFORE = {
  'attention-and-transformers': ['tokenization-deep-dive'],
  'tokens-and-next-word-prediction': ['how-chatgpt-works'],
  'backprop-ninja-manual': ['engine-of-learning-model-training'],
  'mlp-character-language-model': ['neural-network-pipeline'],
  'mixture-of-experts': ['attention-and-transformers'],
  'kv-cache-and-batching': ['attention-and-transformers'],
  'quantization': ['engine-of-learning-model-training'],
  'fixing-retrieval': ['rag-retrieval-augmented-generation'],
  'private-document-search': ['rag-retrieval-augmented-generation'],
  'agent-safety': ['ai-agents-and-tools'],
  'paper-multi-agent-research': ['ai-agents-and-tools'],
  'paper-frugalgpt': ['llm-cost-cascades'],
  'paper-youtube-recommendations': ['feed-ranking'],
  'promises-and-async-await': ['javascript-event-loop'],
  'react-re-renders-visualized': ['closures-and-scope'],
  'where-to-keep-state': ['react-re-renders-visualized'],
  'search-results-out-of-order': ['promises-and-async-await', 'closures-and-scope'],
  'node-thread-pool': ['javascript-event-loop'],
  'lost-updates': ['promises-and-async-await'],
  'vue-reactivity-internals': ['closures-and-scope'],
};

export const helpsToKnow = (e) => (BEFORE[e.slug] || []).map(getBySlug).filter(Boolean);

const wordsOf = (e) => new Set(split(`${e.title} ${e.promise} ${e.slug}`)
  .filter((w) => w.length > 3 && !FILLER.has(w)));

export const nextIn = (e) => {
  const all = getByCategory(e.category);
  return all.length > 1 ? all[(all.indexOf(e) + 1) % all.length] : null;
};

// Other pieces, each with the reason it is there.
export const related = (e, limit = 3) => {
  const skip = new Set([e.slug, nextIn(e)?.slug, ...helpsToKnow(e).map((x) => x.slug)]);
  const picks = [];
  const add = (piece, why) => {
    if (!piece || skip.has(piece.slug) || picks.length >= limit) return;
    skip.add(piece.slug);
    picks.push({ piece, why, to: `/explained/${piece.slug}` });
  };

  allExplainers.filter((x) => (BEFORE[x.slug] || []).includes(e.slug)).slice(0, 2).forEach((x) => add(x, 'Builds on what you just read'));
  linksOf(e).map(getBySlug).forEach((x) => add(x, 'Mentioned in this piece'));
  allExplainers.filter((x) => linksOf(x).includes(e.slug)).forEach((x) => add(x, 'Comes back to this'));

  const mine = wordsOf(e);
  allExplainers.map((x) => ({ x, n: [...wordsOf(x)].filter((w) => mine.has(w)).length + (x.category === e.category ? 1.5 : 0) }))
    .sort((a, b) => b.n - a.n)
    .forEach(({ x }) => add(x, x.category === e.category ? 'On the same subject' : `From ${getCategory(x.category)?.short}`));
  return picks;
};
