#!/usr/bin/env node
// Writes honest sample data so the Radar UI renders before the first
// scheduled ingest. Every item is labeled as a sample, links to a real,
// stable page, and carries seeded:true — the first real ingest run drops
// all of it. Re-run with: node pipeline/seed.mjs && npm run radar:recluster
// && npm run radar:drafts && npm run radar:digest

import { normalizeItem } from './lib/normalize.mjs';
import { PATHS, loadConfig, writeJson } from './lib/store.mjs';
import { nowIso } from './lib/util.mjs';

const config = loadConfig();
const sourceById = new Map(config.sources.map((s) => [s.id, s]));
const hoursAgoIso = (h) => new Date(Date.now() - h * 36e5).toISOString();

const SEED_ITEMS = [
  {
    sourceId: 'react-blog',
    title: 'Sample signal: Tech Radar wired to the React blog feed',
    url: 'https://react.dev/blog',
    summary: 'Sample data. The radar now ingests the official React blog. Real posts from react.dev will replace this entry after the first scheduled run.',
    publishedAt: hoursAgoIso(3),
  },
  {
    sourceId: 'vue-blog',
    title: 'Sample signal: Tech Radar wired to the Vue blog feed',
    url: 'https://blog.vuejs.org',
    summary: 'Sample data. The radar now ingests the official Vue blog. Real posts from blog.vuejs.org will replace this entry after the first scheduled run.',
    publishedAt: hoursAgoIso(5),
  },
  {
    sourceId: 'arxiv-ai',
    title: 'Sample paper signal: attention and retrieval-augmented generation for LLM apps',
    url: 'https://arxiv.org/list/cs.AI/recent',
    summary: 'Sample data showing how an arXiv paper signal renders, including AI Lab explainer suggestions. Real cs.AI/cs.CL/cs.LG submissions will replace it.',
    publishedAt: hoursAgoIso(7),
  },
  {
    sourceId: 'v8-blog',
    title: 'Sample browser-internals signal from the V8 blog',
    url: 'https://v8.dev/blog',
    summary: 'Sample data. Engine-level posts from v8.dev land on the browser internals beat with high source credibility.',
    publishedAt: hoursAgoIso(9),
  },
  {
    sourceId: 'hn',
    title: 'Sample cluster: how the radar groups duplicate stories',
    url: 'https://news.ycombinator.com',
    summary: 'Sample data. When several sources cover one event inside 72 hours, title similarity folds them into a single cluster instead of repeated summaries.',
    publishedAt: hoursAgoIso(6),
    externalScore: 142,
    author: 'sample',
  },
  {
    sourceId: 'mozilla-hacks',
    title: 'Sample cluster: how the radar groups duplicate stories together',
    url: 'https://hacks.mozilla.org',
    summary: 'Sample data. This is the second member of the demo cluster — note it shares one signal note with its sibling rather than getting its own.',
    publishedAt: hoursAgoIso(4),
  },
  {
    sourceId: 'rel-typescript',
    title: 'TypeScript sample release signal from the GitHub releases feed',
    url: 'https://github.com/microsoft/TypeScript/releases',
    summary: 'Sample data. Release feeds for React, Vue, Vite, TypeScript, and Node give the radar first-party changelog signals.',
    publishedAt: hoursAgoIso(11),
  },
];

const items = SEED_ITEMS.map(({ sourceId, ...raw }) => {
  const source = sourceById.get(sourceId);
  if (!source) throw new Error(`Seed references unknown source "${sourceId}"`);
  const signal = normalizeItem(raw, source, config);
  if (!signal) throw new Error(`Seed item failed normalization: ${raw.title}`);
  return signal;
});

writeJson(PATHS.signals, { updatedAt: nowIso(), seeded: true, items });
writeJson(PATHS.clusters, { updatedAt: nowIso(), items: [] });
writeJson(PATHS.posts, { updatedAt: nowIso(), items: [] });
writeJson(PATHS.meta, {
  seeded: true,
  seededAt: nowIso(),
  note: 'Sample data — replaced automatically by the first scheduled ingest run.',
});

console.log(`[radar] seeded ${items.length} sample signals.`);
console.log('[radar] now run: npm run radar:recluster && npm run radar:drafts && npm run radar:digest');
