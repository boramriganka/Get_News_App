#!/usr/bin/env node
// Writes the curated starter set: real stories with real URLs and their real
// publication dates, run through the actual scoring/clustering pipeline, plus
// two human-written starter notes. This is what /radar shows before the first
// scheduled ingest; signals are marked seeded and get replaced by live data
// once the pipeline runs on main.
//
// Re-run with: npm run radar:seed

import { normalizeItem } from './lib/normalize.mjs';
import { scoreAll } from './lib/score.mjs';
import { buildClusters } from './lib/cluster.mjs';
import { validatePost } from './lib/validate.mjs';
import { PATHS, loadConfig, writeJson } from './lib/store.mjs';
import { nowIso } from './lib/util.mjs';

const config = loadConfig();
const sourceById = new Map(config.sources.map((s) => [s.id, s]));

// Hand-picked, load-bearing stories on the site's beats. Every URL is a
// real, stable page; dates are the real publication dates.
const STARTER_ITEMS = [
  {
    sourceId: 'react-blog',
    title: 'React 19',
    url: 'https://react.dev/blog/2024/12/05/react-19',
    publishedAt: '2024-12-05T00:00:00.000Z',
    summary: 'Actions, the use API, ref as a plain prop, and Server Components land in a stable release. Form state moves into the framework with useActionState and useOptimistic.',
  },
  {
    sourceId: 'react-blog',
    title: 'React Compiler Beta Release',
    url: 'https://react.dev/blog/2024/10/21/react-compiler-beta-release',
    publishedAt: '2024-10-21T00:00:00.000Z',
    summary: 'Automatic memoization at build time: the React Compiler beta and its eslint plugin go after useMemo and useCallback boilerplate, with guidance for adopting on existing apps.',
  },
  {
    sourceId: 'vue-blog',
    title: 'Announcing Vue 3.5',
    url: 'https://blog.vuejs.org/posts/vue-3-5',
    publishedAt: '2024-09-03T00:00:00.000Z',
    summary: 'A reactivity system refactor cuts memory use by roughly half, plus lazy hydration for async components, useTemplateRef, and deferred teleport.',
  },
  {
    sourceId: 'rel-typescript',
    title: 'TypeScript v5.7.2',
    url: 'https://github.com/microsoft/TypeScript/releases/tag/v5.7.2',
    publishedAt: '2024-11-22T00:00:00.000Z',
    summary: 'Checks for variables that are never initialized, path rewriting for relative imports, and an es2024 target.',
  },
  {
    sourceId: 'rel-vite',
    title: 'Vite v6.0.0',
    url: 'https://github.com/vitejs/vite/releases/tag/v6.0.0',
    publishedAt: '2024-11-26T00:00:00.000Z',
    summary: 'The Environment API generalizes the dev server so frameworks can model client, SSR, and edge runtimes as first-class module graphs.',
  },
  {
    sourceId: 'rel-node',
    title: 'Node.js v22.0.0',
    url: 'https://github.com/nodejs/node/releases/tag/v22.0.0',
    publishedAt: '2024-04-24T00:00:00.000Z',
    summary: 'V8 12.4, a WebSocket client enabled by default, node --run for package.json scripts, and require() of ESM graphs behind a flag.',
  },
  {
    sourceId: 'v8-blog',
    title: 'Maglev — V8’s Fastest Optimizing JIT',
    url: 'https://v8.dev/blog/maglev',
    publishedAt: '2023-12-05T00:00:00.000Z',
    summary: 'A mid-tier optimizing compiler between Sparkplug and TurboFan — why short-lived web code needs fast-but-decent optimization more than peak throughput.',
  },
  {
    sourceId: 'arxiv-ai',
    title: 'Attention Is All You Need',
    url: 'https://arxiv.org/abs/1706.03762',
    publishedAt: '2017-06-12T00:00:00.000Z',
    author: 'Vaswani et al.',
    summary: 'The Transformer: dispenses with recurrence and convolutions entirely in favor of attention. The architecture underneath every modern LLM.',
  },
  {
    sourceId: 'arxiv-ai',
    title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
    url: 'https://arxiv.org/abs/2005.11401',
    publishedAt: '2020-05-22T00:00:00.000Z',
    author: 'Lewis et al.',
    summary: 'Combines a parametric seq2seq model with a non-parametric retriever — the paper that named RAG and framed the pattern most production LLM apps still use.',
  },
  {
    sourceId: 'arxiv-ai',
    title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
    url: 'https://arxiv.org/abs/2210.03629',
    publishedAt: '2022-10-06T00:00:00.000Z',
    author: 'Yao et al.',
    summary: 'Interleaves chain-of-thought with tool calls so the model reasons about what it observes — the loop that became the standard agent pattern.',
  },
  {
    sourceId: 'arxiv-ai',
    title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
    url: 'https://arxiv.org/abs/2501.12948',
    publishedAt: '2025-01-22T00:00:00.000Z',
    author: 'DeepSeek-AI',
    summary: 'Reasoning trained with large-scale RL — emerging in R1-Zero without supervised fine-tuning first — plus distilled small models that inherit much of the capability.',
  },
];

const seedTime = nowIso();

const items = STARTER_ITEMS.map(({ sourceId, ...raw }) => {
  const source = sourceById.get(sourceId);
  if (!source) throw new Error(`Starter set references unknown source "${sourceId}"`);
  const signal = normalizeItem(raw, source, config);
  if (!signal) throw new Error(`Starter item failed normalization: ${raw.title}`);
  return signal;
});

const { clusters, signals } = buildClusters(scoreAll(items, config), config);
const clusterOf = (url) => signals.find((s) => s.url === url)?.clusterId ?? null;

// Two human-written starter notes so the note formats show real work, not
// placeholders. generated:false — these are authored, not pipeline output.
const STARTER_POSTS = [
  {
    id: 'post_react19_note',
    type: 'signal',
    title: 'React 19 is the new baseline — what actually changed',
    dek: 'Actions, use(), and stable Server Components move real app plumbing into the framework. A field note on what to adopt first.',
    tags: ['react'],
    sources: [
      { title: 'React 19', url: 'https://react.dev/blog/2024/12/05/react-19', source: 'React Blog' },
      { title: 'React Compiler Beta Release', url: 'https://react.dev/blog/2024/10/21/react-compiler-beta-release', source: 'React Blog' },
    ],
    blocks: [
      {
        type: 'summary',
        content: 'React 19 stabilizes the ideas React has circled for two years: Actions absorb form submission state, use() reads promises and context conditionally, ref becomes a plain prop, and Server Components ship stable for frameworks to build on. None of it forces a rewrite — but together it moves a lot of userland boilerplate into the framework.',
      },
      {
        type: 'whyItMatters',
        items: [
          'Form handling — pending state, optimistic updates, error recovery — stops being a userland pattern and becomes framework vocabulary (useActionState, useOptimistic).',
          'ref as a prop starts forwardRef on its way out, which simplifies every component library that wraps DOM nodes.',
          'Stable Server Components plus the compiler beta make RSC-first frameworks the ecosystem’s clear direction of travel.',
        ],
      },
      {
        type: 'developerImpact',
        items: [
          'Run the React 19 codemods on a branch and read the upgrade guide’s breaking-changes list — most apps land with mechanical fixes.',
          'Adopt Actions where you currently hand-roll isSubmitting state; leave working forms alone.',
          'If you maintain a component library, audit forwardRef usage now rather than after your consumers upgrade.',
        ],
      },
      {
        type: 'sources',
        items: [
          { title: 'React 19', url: 'https://react.dev/blog/2024/12/05/react-19', source: 'React Blog' },
          { title: 'React Compiler Beta Release', url: 'https://react.dev/blog/2024/10/21/react-compiler-beta-release', source: 'React Blog' },
        ],
      },
    ],
    status: 'published',
    generated: false,
    generator: 'human',
    autoPublished: false,
    clusterId: clusterOf('https://react.dev/blog/2024/12/05/react-19'),
    createdAt: seedTime,
    publishedAt: seedTime,
    seeded: true,
  },
  {
    id: 'post_deepseek_r1_note',
    type: 'paperBreakdown',
    title: 'DeepSeek-R1: reasoning via RL, distilled down to runnable sizes',
    dek: 'The interesting part is not the benchmark race — it is that pure RL produced reasoning behavior, and that distillation carries it into small open models.',
    tags: ['llm', 'ai-papers'],
    sources: [
      { title: 'DeepSeek-R1 (arXiv 2501.12948)', url: 'https://arxiv.org/abs/2501.12948', source: 'arXiv' },
    ],
    blocks: [
      {
        type: 'summary',
        content: 'DeepSeek-R1 trains reasoning with large-scale reinforcement learning, and the R1-Zero ablation shows the behavior emerging without a supervised fine-tuning stage first. For practitioners the release that matters is the distilled family: small dense models that inherit a surprising share of the reasoning capability and run on local hardware.',
      },
      {
        type: 'paperBreakdown',
        sections: [
          {
            heading: 'Method',
            content: 'R1-Zero applies GRPO-style RL directly to the base model with rule-based rewards for answer correctness and output format — no learned reward model in the loop. R1 proper adds a small cold-start SFT stage and further RL rounds to fix the readability and language-mixing problems R1-Zero exhibits.',
          },
          {
            heading: 'Limitations the paper itself flags',
            content: 'Few-shot prompting degrades performance (zero-shot works better), and software-engineering tasks improved less because RL evaluation there is slow. The smallest distilled models keep the reasoning style but lose a meaningful share of the capability.',
          },
        ],
      },
      {
        type: 'whyItMatters',
        items: [
          'Evidence that reasoning is trainable as a behavior, not just prompted — outcome-reward RL produced self-checking and backtracking on its own.',
          'Distilled variants run via Ollama on a laptop, which changes what “local model” can mean — including for this site’s own draft pipeline.',
          'Open weights at this level reset the floor for what closed APIs have to justify charging for.',
        ],
      },
      {
        type: 'developerImpact',
        items: [
          'Pull a distilled reasoning model locally and compare it on one of your real tasks before believing any benchmark table.',
          'Budget for longer generations: reasoning models trade latency and tokens for accuracy.',
        ],
      },
      {
        type: 'sources',
        items: [
          { title: 'DeepSeek-R1 (arXiv 2501.12948)', url: 'https://arxiv.org/abs/2501.12948', source: 'arXiv' },
        ],
      },
    ],
    status: 'published',
    generated: false,
    generator: 'human',
    autoPublished: false,
    clusterId: clusterOf('https://arxiv.org/abs/2501.12948'),
    createdAt: seedTime,
    publishedAt: seedTime,
    seeded: true,
  },
];

for (const post of STARTER_POSTS) {
  const v = validatePost(post, config);
  if (!v.ok) throw new Error(`Starter post "${post.id}" invalid: ${v.errors.join('; ')}`);
}

writeJson(PATHS.signals, { updatedAt: seedTime, seeded: true, items: signals });
writeJson(PATHS.clusters, { updatedAt: seedTime, items: clusters });
writeJson(PATHS.posts, { updatedAt: seedTime, items: STARTER_POSTS });
writeJson(PATHS.meta, {
  seeded: true,
  seededAt: seedTime,
  note: 'Curated starter set — replaced by live signals after the first scheduled ingest run.',
});

console.log(`[radar] seeded ${signals.length} curated signals, ${clusters.length} clusters, ${STARTER_POSTS.length} starter notes.`);
