// Fixture-based tests for the Tech Radar pipeline (no network).
// Run with: npm run radar:test  (node --test pipeline/test)

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { canonicalUrl, jaccard, titleTokens, truncateAtWord, decodeEntities } from '../lib/util.mjs';
import { parseFeed } from '../lib/feeds.mjs';
import { matchTopics, normalizeItem } from '../lib/normalize.mjs';
import { scoreAll } from '../lib/score.mjs';
import { buildClusters } from '../lib/cluster.mjs';
import { makeSignalPost, makeDailyBriefing } from '../lib/draft.mjs';
import { validateLlmBlocks } from '../lib/llm.mjs';
import { validatePost } from '../lib/validate.mjs';
import { autoPublishGate } from '../lib/safety.mjs';

const CONFIG = {
  topics: [
    { id: 'react', label: 'React', weight: 1.0, keywords: ['react', 'server components'] },
    { id: 'llm', label: 'LLMs', weight: 1.0, keywords: ['llm', 'large language model', 'claude'] },
    { id: 'ai-papers', label: 'AI papers', weight: 0.95, keywords: ['rag', 'attention'] },
  ],
  sources: [],
  scoring: { relevanceWeight: 0.5, credibilityWeight: 0.35, externalWeight: 0.15, relevanceSaturation: 1.6, externalScoreLog10Cap: 3 },
  clustering: { windowHours: 72, titleSimilarityThreshold: 0.5 },
  drafting: { minImportance: 0.55, maxSignalDraftsPerRun: 3, maxClusterAgeHours: 48, llm: { provider: 'ollama', host: 'http://127.0.0.1:11434', model: 'llama3.2', numPredict: 1024, timeoutMs: 120000 } },
  autoPublish: {
    enabled: true,
    allowedTypes: ['signal', 'briefing'],
    maxSummaryChars: 700,
    maxItemChars: 300,
    maxItemsPerBlock: 8,
    riskyTerms: ['vulnerability', 'cve-', 'lawsuit'],
  },
  limits: { maxStoredSignals: 250, maxStoredPosts: 120, signalRetentionDays: 14, rawSnippetMaxChars: 240 },
  postTypes: ['signal', 'briefing', 'deepDive', 'paperBreakdown', 'explainer', 'lab'],
  blockTypes: ['summary', 'whyItMatters', 'developerImpact', 'checklist', 'sources', 'timeline', 'code', 'comparisonTable', 'architectureNote', 'paperBreakdown', 'interactiveExplainer'],
};

const HN_SOURCE = { id: 'hn', name: 'Hacker News', type: 'hackernews', credibility: 0.6 };
const BLOG_SOURCE = { id: 'react-blog', name: 'React Blog', type: 'feed', credibility: 0.95, impliedTags: ['react'] };

const rawItem = (overrides = {}) => ({
  title: 'React Server Components hit stable',
  url: 'https://example.com/react-rsc?utm_source=feed',
  author: 'dan',
  publishedAt: new Date().toISOString(),
  summary: '<p>Server components are now <b>stable</b> in the latest release.</p>',
  externalScore: 320,
  discussionUrl: 'https://news.ycombinator.com/item?id=1',
  ...overrides,
});

test('canonicalUrl strips tracking params, hash, and trailing slash', () => {
  assert.equal(
    canonicalUrl('https://Example.com/post/?utm_source=x&ref=hn#section'),
    'https://example.com/post'
  );
  assert.equal(canonicalUrl('ftp://example.com/x'), null);
  assert.equal(canonicalUrl('not a url'), null);
  // identical stories shared with different tracking hash to the same URL
  assert.equal(
    canonicalUrl('https://a.dev/x?utm_campaign=1'),
    canonicalUrl('https://a.dev/x')
  );
});

test('parseFeed handles RSS 2.0', () => {
  const rss = `<?xml version="1.0"?><rss><channel>
    <item>
      <title><![CDATA[Vite 6 released]]></title>
      <link>https://vite.dev/blog/v6</link>
      <pubDate>Tue, 10 Jun 2026 10:00:00 GMT</pubDate>
      <dc:creator>Evan You</dc:creator>
      <description><![CDATA[<p>Vite 6 ships a new &amp; faster dev server.</p>]]></description>
    </item>
  </channel></rss>`;
  const items = parseFeed(rss);
  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'Vite 6 released');
  assert.equal(items[0].url, 'https://vite.dev/blog/v6');
  assert.equal(items[0].author, 'Evan You');
  assert.match(items[0].summary, /faster dev server/);
  assert.ok(!items[0].summary.includes('<p>'));
});

test('parseFeed handles Atom with rel=alternate links and nested author', () => {
  const atom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">
    <entry>
      <title>Attention Is Still All You Need</title>
      <link rel="related" href="https://arxiv.org/pdf/9999.0001"/>
      <link rel="alternate" type="text/html" href="https://arxiv.org/abs/9999.0001"/>
      <published>2026-06-10T00:00:00Z</published>
      <author><name>A. Researcher</name></author>
      <summary>We revisit attention mechanisms in large language models.</summary>
    </entry>
  </feed>`;
  const items = parseFeed(atom);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, 'https://arxiv.org/abs/9999.0001');
  assert.equal(items[0].author, 'A. Researcher');
  assert.equal(items[0].publishedAt, '2026-06-10T00:00:00.000Z');
});

test('matchTopics uses word boundaries (no "rag" inside "storage")', () => {
  assert.deepEqual(matchTopics('New storage engine for averages', CONFIG.topics), []);
  assert.deepEqual(matchTopics('A RAG pipeline with attention tricks', CONFIG.topics), ['ai-papers']);
  assert.deepEqual(matchTopics('React agents?? no - react only', CONFIG.topics), ['react']);
});

test('cs: keywords match case-sensitively (React vs the ReAct paper)', () => {
  const topics = [{ id: 'react', label: 'React', weight: 1, keywords: ['cs:React', 'server components'] }];
  assert.deepEqual(matchTopics('React 19 released', topics), ['react']);
  assert.deepEqual(matchTopics('Server components everywhere', topics), ['react']);
  assert.deepEqual(matchTopics('ReAct: Synergizing Reasoning and Acting', topics), []);
  assert.deepEqual(matchTopics('react hooks guide', topics), []);
});

test('normalizeItem produces the common schema', () => {
  const signal = normalizeItem(rawItem(), HN_SOURCE, CONFIG);
  assert.match(signal.id, /^sig_[0-9a-f]{12}$/);
  assert.equal(signal.url, 'https://example.com/react-rsc');
  assert.equal(signal.source, 'hn');
  assert.equal(signal.sourceCredibility, 0.6);
  assert.deepEqual(signal.tags, ['react']);
  assert.ok(signal.rawSnippet.includes('stable'));
  assert.ok(!signal.rawSnippet.includes('<'));
  assert.equal(signal.clusterId, null);
  assert.equal(signal.status, 'new');
  for (const key of ['id', 'title', 'source', 'url', 'author', 'publishedAt', 'summary', 'tags', 'rawSnippet', 'importanceScore', 'noveltyScore', 'sourceCredibility', 'clusterId', 'status']) {
    assert.ok(key in signal, `missing field ${key}`);
  }
});

test('normalizeItem rejects junk and applies implied source tags', () => {
  assert.equal(normalizeItem(rawItem({ url: 'javascript:alert(1)' }), HN_SOURCE, CONFIG), null);
  assert.equal(normalizeItem(rawItem({ title: '  ' }), HN_SOURCE, CONFIG), null);
  const signal = normalizeItem(rawItem({ title: 'Compiler notes', summary: '' }), BLOG_SOURCE, CONFIG);
  assert.deepEqual(signal.tags, ['react']);
});

test('scoring stays in [0,1] and rewards relevance + credibility', () => {
  const hot = normalizeItem(rawItem(), BLOG_SOURCE, CONFIG);
  const dull = normalizeItem(rawItem({ title: 'Gardening tips for June', url: 'https://x.com/garden', summary: 'tomatoes', externalScore: 3 }), HN_SOURCE, CONFIG);
  const scored = scoreAll([hot, dull], CONFIG);
  for (const s of scored) {
    assert.ok(s.importanceScore >= 0 && s.importanceScore <= 1);
    assert.ok(s.noveltyScore >= 0 && s.noveltyScore <= 1);
    assert.equal(s.status, 'scored');
  }
  const [hotScored, dullScored] = scored;
  assert.ok(hotScored.importanceScore > dullScored.importanceScore);
});

test('novelty drops for a later near-duplicate title', () => {
  const t0 = '2026-06-10T00:00:00.000Z';
  const t1 = '2026-06-10T06:00:00.000Z';
  const first = normalizeItem(rawItem({ title: 'Claude ships new agent tool API', url: 'https://a.dev/1', publishedAt: t0 }), HN_SOURCE, CONFIG);
  const echo = normalizeItem(rawItem({ title: 'Claude ships new agent tool API today', url: 'https://b.dev/2', publishedAt: t1 }), HN_SOURCE, CONFIG);
  const [a, b] = scoreAll([first, echo], CONFIG);
  assert.equal(a.noveltyScore, 1);
  assert.ok(b.noveltyScore < 0.5, `expected echo novelty < 0.5, got ${b.noveltyScore}`);
});

test('clustering groups near-duplicate stories and dedupes by URL hash', () => {
  const t = (h) => new Date(Date.parse('2026-06-10T00:00:00Z') + h * 36e5).toISOString();
  const signals = scoreAll([
    normalizeItem(rawItem({ title: 'React Compiler reaches release candidate', url: 'https://react.dev/rc', publishedAt: t(0) }), BLOG_SOURCE, CONFIG),
    normalizeItem(rawItem({ title: 'React Compiler release candidate announced', url: 'https://news.site/react-rc', publishedAt: t(2) }), HN_SOURCE, CONFIG),
    normalizeItem(rawItem({ title: 'PostgreSQL 18 beta benchmarks', url: 'https://pg.org/18', publishedAt: t(1) }), HN_SOURCE, CONFIG),
  ], CONFIG);

  const { clusters, signals: withClusters } = buildClusters(signals, CONFIG);
  assert.equal(clusters.length, 2);
  const reactCluster = clusters.find((c) => c.size === 2);
  assert.ok(reactCluster, 'expected the two React Compiler stories to cluster');
  assert.equal(new Set(withClusters.map((s) => s.clusterId)).size, 2);
  // identical canonical URLs normalize to the same id → same signal
  const dup1 = normalizeItem(rawItem({ url: 'https://react.dev/rc?utm_source=x' }), HN_SOURCE, CONFIG);
  const dup2 = normalizeItem(rawItem({ url: 'https://react.dev/rc' }), HN_SOURCE, CONFIG);
  assert.equal(dup1.id, dup2.id);
});

function draftFixture() {
  const t = new Date().toISOString();
  const signals = scoreAll([
    normalizeItem(rawItem({ title: 'React Compiler reaches release candidate', url: 'https://react.dev/rc', publishedAt: t }), BLOG_SOURCE, CONFIG),
    normalizeItem(rawItem({ title: 'React Compiler release candidate announced', url: 'https://news.site/react-rc', publishedAt: t }), HN_SOURCE, CONFIG),
  ], CONFIG);
  const { clusters, signals: withClusters } = buildClusters(signals, CONFIG);
  return { cluster: clusters[0], members: withClusters };
}

test('template signal post validates and passes the safety gate', () => {
  const { cluster, members } = draftFixture();
  const post = makeSignalPost({ cluster, members, config: CONFIG });
  const validation = validatePost(post, CONFIG);
  assert.deepEqual(validation.errors, []);
  assert.equal(post.type, 'signal');
  assert.equal(post.generated, true);
  assert.equal(post.generator, 'template');
  const gate = autoPublishGate(post, members, CONFIG);
  assert.deepEqual(gate.reasons, []);
  assert.ok(gate.ok);
});

test('validatePost fails closed on unknown block types', () => {
  const { cluster, members } = draftFixture();
  const post = makeSignalPost({ cluster, members, config: CONFIG });
  post.blocks.push({ type: 'customWidget', content: 'injected component' });
  const validation = validatePost(post, CONFIG);
  assert.ok(!validation.ok);
  assert.ok(validation.errors.some((e) => e.includes('unknown block type')));
});

test('safety gate blocks missing attribution, risky terms, copied text, and reviewed-only types', () => {
  const { cluster, members } = draftFixture();

  const noSources = makeSignalPost({ cluster, members, config: CONFIG });
  noSources.sources = [];
  noSources.blocks = noSources.blocks.filter((b) => b.type !== 'sources');
  assert.ok(!autoPublishGate(noSources, members, CONFIG).ok);

  const risky = makeSignalPost({ cluster, members, config: CONFIG });
  risky.blocks[0].content += ' A vulnerability was reported in the toolchain.';
  const riskyGate = autoPublishGate(risky, members, CONFIG);
  assert.ok(!riskyGate.ok);
  assert.ok(riskyGate.reasons.some((r) => r.includes('vulnerability')));

  const copying = makeSignalPost({ cluster, members, config: CONFIG });
  const snippetSource = { ...members[0], rawSnippet: 'the quick brown fox jumps over the lazy dog while twelve words pass by here' };
  copying.blocks[0].content = 'Quote: the quick brown fox jumps over the lazy dog while twelve words pass by here.';
  assert.ok(!autoPublishGate(copying, [snippetSource], CONFIG).ok);

  const deepDive = makeSignalPost({ cluster, members, config: CONFIG });
  deepDive.type = 'deepDive';
  assert.ok(!autoPublishGate(deepDive, members, CONFIG).ok);

  const disabled = makeSignalPost({ cluster, members, config: CONFIG });
  assert.ok(!autoPublishGate(disabled, members, CONFIG, { enabled: false }).ok);
});

test('daily briefing builds from recent clusters and validates', () => {
  const { cluster, members } = draftFixture();
  const post = makeDailyBriefing({
    dateStr: '2026-06-12',
    clusters: [cluster],
    signals: members,
    config: CONFIG,
  });
  assert.ok(post);
  assert.equal(post.type, 'briefing');
  const validation = validatePost(post, CONFIG);
  assert.deepEqual(validation.errors, []);
  assert.ok(post.blocks.some((b) => b.type === 'sources'));
  assert.ok(post.blocks.some((b) => b.type === 'checklist'));
  // empty day → no briefing
  assert.equal(makeDailyBriefing({ dateStr: '2026-06-12', clusters: [], signals: [], config: CONFIG }), null);
});

test('LLM output validation rejects URLs, oversize, and wrong shapes', () => {
  const good = {
    summary: 'React Compiler reached release candidate. Teams can now try it on stable APIs.',
    whyItMatters: ['Compiler output changes rendering assumptions.'],
    developerImpact: ['Try it behind a flag before adopting.'],
    checklist: [],
  };
  assert.ok(validateLlmBlocks(good));
  assert.equal(validateLlmBlocks({ ...good, summary: 'see https://spam.example' }), null);
  assert.equal(validateLlmBlocks({ ...good, whyItMatters: [] }), null);
  assert.equal(validateLlmBlocks({ ...good, developerImpact: 'not an array' }), null);
  assert.equal(validateLlmBlocks({ ...good, summary: 'x'.repeat(900) }), null);
  assert.equal(validateLlmBlocks(null), null);
});

test('text utils: truncateAtWord and entities', () => {
  assert.equal(truncateAtWord('one two three four', 40), 'one two three four');
  const cut = truncateAtWord('word '.repeat(100), 50);
  assert.ok(cut.length <= 51 && cut.endsWith('…'));
  assert.equal(decodeEntities('a &amp; b &#39;c&#39; &#x2014;'), "a & b 'c' —");
  assert.ok(jaccard(titleTokens('React Compiler RC'), titleTokens('React Compiler RC announced')) > 0.5);
});
