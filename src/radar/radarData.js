// Read-side selectors over the radar data files. The pipeline writes these
// JSON files and CI commits them, so a deploy is the only refresh cycle —
// everything here is static imports, no runtime fetching.

import signalsData from '../data/radar/signals.json';
import clustersData from '../data/radar/clusters.json';
import postsData from '../data/radar/posts.json';
import metaData from '../data/radar/meta.json';
import config from './config.json';

export const radarConfig = config;

export const signals = signalsData.items || [];
export const clusters = clustersData.items || [];
export const posts = postsData.items || [];

export const meta = {
  ...metaData,
  updatedAt: signalsData.updatedAt || null,
  seeded: signalsData.seeded === true,
};

const topicById = new Map(config.topics.map((t) => [t.id, t]));
const sourceById = new Map(config.sources.map((s) => [s.id, s]));

export const topicLabel = (id) => topicById.get(id)?.label || id;
export const sourceName = (id) => sourceById.get(id)?.name || id;

export const signalById = new Map(signals.map((s) => [s.id, s]));

export const publishedPosts = posts
  .filter((p) => p.status === 'published')
  .sort((a, b) => String(b.publishedAt || b.createdAt || '').localeCompare(String(a.publishedAt || a.createdAt || '')));

export const queuedPosts = posts.filter((p) => p.status === 'needsReview');

export const getPostById = (id) => posts.find((p) => p.id === id);

// Published signal note for a cluster, used to surface "why this matters"
// next to the raw stream.
export const signalPostByCluster = new Map(
  publishedPosts.filter((p) => p.clusterId).map((p) => [p.clusterId, p])
);

export const latestBriefing = publishedPosts
  .filter((p) => p.type === 'briefing')
  .sort((a, b) => String(b.digestDate || '').localeCompare(String(a.digestDate || '')))[0] || null;

export const POST_TYPE_LABELS = {
  signal: 'Signal note',
  briefing: 'Daily briefing',
  deepDive: 'Deep breakdown',
  paperBreakdown: 'Paper breakdown',
  explainer: 'Explainer',
  lab: 'Lab idea',
};

export function timeAgo(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const minutes = Math.round((Date.now() - t) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days}d ago`;
  const date = new Date(t);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatDate(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  return new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

const DAY_MS = 24 * 36e5;

export const signalsWithinDays = (days) =>
  signals.filter((s) => Date.now() - Date.parse(s.publishedAt || 0) <= days * DAY_MS);

export const clustersWithinDays = (days) =>
  clusters.filter((c) => Date.now() - Date.parse(c.latestAt || 0) <= days * DAY_MS);
