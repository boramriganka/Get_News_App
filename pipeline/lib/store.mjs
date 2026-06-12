// State lives as JSON under src/data/radar/ so the CRA bundle imports it
// statically. Publishing IS a git commit: the pipeline writes these files,
// CI commits them to main, Vercel redeploys. Git history doubles as the
// audit log of everything the system ever published.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const PATHS = {
  root: ROOT,
  config: join(ROOT, 'src', 'radar', 'config.json'),
  dataDir: join(ROOT, 'src', 'data', 'radar'),
  signals: join(ROOT, 'src', 'data', 'radar', 'signals.json'),
  clusters: join(ROOT, 'src', 'data', 'radar', 'clusters.json'),
  posts: join(ROOT, 'src', 'data', 'radar', 'posts.json'),
  meta: join(ROOT, 'src', 'data', 'radar', 'meta.json'),
};

export function loadConfig() {
  return JSON.parse(readFileSync(PATHS.config, 'utf8'));
}

export function readJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

export function loadState() {
  return {
    signals: readJson(PATHS.signals, { updatedAt: null, seeded: false, items: [] }),
    clusters: readJson(PATHS.clusters, { updatedAt: null, items: [] }),
    posts: readJson(PATHS.posts, { updatedAt: null, items: [] }),
    meta: readJson(PATHS.meta, {}),
  };
}

const time = (iso) => Date.parse(iso ?? 0) || 0;

export function capSignals(items, config) {
  const retentionMs = config.limits.signalRetentionDays * 24 * 36e5;
  return items
    .filter((s) => Date.now() - time(s.fetchedAt || s.publishedAt) <= retentionMs)
    .sort((a, b) => time(b.publishedAt) - time(a.publishedAt))
    .slice(0, config.limits.maxStoredSignals);
}

// Published and queued posts are kept newest-first up to the cap; rejected
// drafts age out after 30 days so the queue history stays inspectable for a
// while without growing forever.
export function capPosts(items, config) {
  const thirtyDaysMs = 30 * 24 * 36e5;
  return items
    .filter((p) => p.status !== 'rejected' || Date.now() - time(p.createdAt) <= thirtyDaysMs)
    .sort((a, b) => time(b.createdAt) - time(a.createdAt))
    .slice(0, config.limits.maxStoredPosts);
}
