// Finding things: search over every piece and every guide chapter, and the
// suggestions shown inside an article. Pure functions, so they can be tested.
import allExplainers, { getBySlug, getByCategory } from './index';
import { getCategory } from './categories';
import { parseBlocks } from '../utils/richText';

/* ---------- Search ---------- */

const FILLER = new Set(('a an and are as at be but by can did do does for from get how i in is it its me my of on or so '
  + 'that the then there this to was what when where which who why will with you your explain meaning').split(' '));

// Technical names people type, and the pieces or chapters that answer them. Our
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
  'editing-the-same-document build-a-shared-document-editor': 'ot crdt crdts collaborative collaboration gdocs multiplayer',
  'build-a-shared-document-editor': 'docs notion',
  'dragging-on-a-canvas build-a-drawing-tool': 'canvas excalidraw whiteboard miro',
  'why-feeds-repeat-posts #asking-for-more': 'pagination paging cursor offset',
  'long-lists #thousands-of-posts': 'virtualization virtualisation virtualized virtualised windowing infinite',
  'masonry-layout build-a-wall-of-pictures': 'masonry pinterest',
  'build-a-news-feed': 'twitter facebook instagram newsfeed',
  'pressing-buy-twice #the-job-that-came-twice': 'idempotency idempotent retry retries duplicate',
  'build-an-online-shop': 'ecommerce checkout cart amazon payment payments stripe',
  '#being-found': 'seo',
  '#where-the-page-is-built #who-builds-which-page': 'ssr csr hydration spa prerendering',
  '#text-from-strangers': 'xss csp sanitize',
  '#for-everyone-everywhere build-a-drawing-tool': 'a11y accessibility i18n rtl aria',
  '#a-form-people-get-through': 'form forms autofill',
  '#news-while-you-watch editing-the-same-document': 'websocket websockets sse polling realtime',
  '#a-like-that-feels-instant #a-basket-that-reacts': 'optimistic',
  '#reading-in-a-tunnel build-a-drawing-tool': 'offline',
  'react-re-renders-visualized #what-makes-a-component-run': 'rerender rerenders rerendering re-render',
  'where-to-keep-state #memo-and-why': 'memoization memoize',
  '#memo-and-why': 'usememo usecallback memo',
  '#refs-a-box': 'useref ref refs forwardref useimperativehandle',
  '#context-without': 'usecontext context',
  '#before-paint #fetching-without': 'useeffect',
  '#when-the-writer #streams-a-little': 'stream streams',
  '#older-patterns': 'hoc hocs higher-order',
  '#escaping-the-box': 'modal dropdown z-index zindex overlay',
  '#before-paint': 'flicker flash tooltip',
  '#debounce-that-really-waits': 'throttle throttling debouncing',
  'search-results-out-of-order #when-the-answers-come-back': 'race races',
  '#when-a-component-breaks': 'boundary boundaries crash',
  'node-thread-pool #the-four-helpers': 'threadpool libuv',
  '#how-one-thread-watches': 'epoll kqueue nonblocking',
  '#giving-heavy-work': 'worker workers cpu',
  '#using-all-the-cores': 'cluster pm2 cores',
  'averages-hide-slow-pages #the-slow-few': 'latency p99 p95 percentile percentiles',
  '#finding-a-leak #memory-and-what-a-leak-is': 'leak leaks gc heap garbage',
  '#how-https-knows': 'tls ssl https certificate',
  '#turning-a-name': 'dns',
  '#closing-down-politely': 'shutdown sigterm',
  'backpressure #when-the-writer': 'highwatermark drain',
  'core-web-vitals': 'lcp inp cls lighthouse',
  'a-timer-with-somebody-in-it': 'pomodoro timer timers focus dearmemory webgl shader animation storytelling',
  'color-systems-for-developers': 'colour colours palette',
}).flatMap(([places, terms]) => terms.split(' ').map((t) => [t, places.split(' ')]))
  .reduce((map, [t, places]) => ({ ...map, [t]: [...(map[t] || []), ...places] }), {});

export const PLACES = [...new Set(Object.values(MEANS).flat())];

const isMeant = (item, w) => (Object.hasOwn(MEANS, w) ? MEANS[w] : [])
  .some((place) => (place[0] === '#' ? item.route.includes(place) : item.route === `/explained/${place}`));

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
  built = allExplainers.flatMap((e) => {
    const topic = getCategory(e.category)?.short || '';
    const route = `/explained/${e.slug}`;
    const piece = entry('explainer', e.title, e.promise, route, `${e.slug.replace(/-/g, ' ')} ${topic}`, `${e.promise} ${textsOf(e).join(' ')}`, {
      where: e.kind === 'guide' ? `Full guide, ${e.chapterCount} chapters` : `${topic}, ${e.readingTime} min`,
      guide: e.kind === 'guide',
    });
    return [piece, ...(e.chapterList || []).map((c, i) => entry('explainer', c.title, c.ask, `${route}#${c.id}`, c.names, c.ask, {
      where: `Chapter ${i + 1} of ${e.title}`, chapter: true,
    }))];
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
    return { item, score: score - missed * 5 + (item.guide ? 1.5 : 0) - (item.chapter ? 0.5 : 0) };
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
  ['Why is my dropdown cut off?', '/explained/react-from-the-inside#escaping-the-box-portals'],
  ['How can two people type in one document?', '/explained/build-a-shared-document-editor'],
  ['Why does my server get slow at reading files?', '/explained/node-thread-pool'],
];

/* ---------- Suggestions inside an article ---------- */

const linksIn = (texts) => [...new Set(texts.flatMap(parseBlocks).flatMap((b) => b.parts || [])
  .filter((p) => p.href?.startsWith('/explained/')).map((p) => p.href.slice(11).split('#')[0]))];

const linksOf = (e) => linksIn(textsOf(e));

// The chapter of a full guide that uses the same demo as a short piece.
export const fullerVersion = (e) => {
  if (!e.interactiveId) return null;
  const guides = allExplainers.filter((g) => g.kind === 'guide').sort((a, b) => (b.category === e.category) - (a.category === e.category));
  for (const guide of guides) {
    const at = guide.chapterList.findIndex((c) => c.labs.includes(e.interactiveId));
    if (at >= 0) return { guide, chapter: guide.chapterList[at], number: at + 1 };
  }
  return null;
};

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
  'react-from-the-inside': ['closures-and-scope'],
  'node-thread-pool': ['javascript-event-loop'],
  'the-event-loop-and-the-waiting': ['how-node-runs-your-code', 'javascript-event-loop'],
  'bytes-streams-and-the-network': ['the-event-loop-and-the-waiting'],
  'running-node-for-real': ['the-event-loop-and-the-waiting'],
  'lost-updates': ['promises-and-async-await'],
  'build-a-news-feed': ['why-feeds-repeat-posts'],
  'build-a-drawing-tool': ['dragging-on-a-canvas'],
  'build-a-shared-document-editor': ['editing-the-same-document'],
  'build-a-wall-of-pictures': ['masonry-layout'],
  'vue-reactivity-internals': ['closures-and-scope'],
};

export const helpsToKnow = (e) => (BEFORE[e.slug] || []).map(getBySlug).filter(Boolean);

const wordsOf = (e) => new Set(split(`${e.title} ${e.promise} ${e.slug} ${(e.chapterList || []).map((c) => c.title).join(' ')}`)
  .filter((w) => w.length > 3 && !FILLER.has(w)));

export const nextIn = (e) => {
  const all = getByCategory(e.category);
  return all.length > 1 ? all[(all.indexOf(e) + 1) % all.length] : null;
};

// Other pieces, each with the reason it is there.
export const related = (e, limit = 3) => {
  const skip = new Set([e.slug, nextIn(e)?.slug, ...helpsToKnow(e).map((x) => x.slug)]);
  const fuller = fullerVersion(e);
  const picks = [];
  const add = (piece, why, to) => {
    if (!piece || skip.has(piece.slug) || picks.length >= limit) return;
    skip.add(piece.slug);
    picks.push({ piece, why, to: to || `/explained/${piece.slug}` });
  };

  if (fuller) { skip.delete(fuller.guide.slug); add(fuller.guide, `The long version, in chapter ${fuller.number}`, `/explained/${fuller.guide.slug}#${fuller.chapter.id}`); }
  allExplainers.filter((x) => (BEFORE[x.slug] || []).includes(e.slug)).slice(0, 2).forEach((x) => add(x, 'Builds on what you just read'));
  if (e.kind === 'guide') {
    const labs = e.chapterList.flatMap((c) => c.labs);
    allExplainers.filter((x) => x.interactiveId && labs.includes(x.interactiveId)).slice(0, 1).forEach((x) => add(x, 'A two-minute version to share'));
  }
  linksOf(e).map(getBySlug).forEach((x) => add(x, 'Mentioned in this piece'));
  allExplainers.filter((x) => linksOf(x).includes(e.slug)).forEach((x) => add(x, 'Comes back to this'));

  const mine = wordsOf(e);
  allExplainers.map((x) => ({ x, n: [...wordsOf(x)].filter((w) => mine.has(w)).length + (x.category === e.category ? 1.5 : 0) }))
    .sort((a, b) => b.n - a.n)
    .forEach(({ x }) => add(x, x.category === e.category ? 'On the same subject' : `From ${getCategory(x.category)?.short}`));
  return picks;
};
