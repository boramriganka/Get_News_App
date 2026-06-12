// Deduplication and clustering. Dedupe is free — signal ids hash the
// canonical URL, so the store merges exact duplicates. Clustering groups
// near-duplicate stories (same event covered by several sources) by title
// similarity inside a time window, so the site never publishes repeated
// summaries of one event.

import { jaccard, round2, sha1, titleTokens } from './util.mjs';

export function buildClusters(signals, config) {
  const { windowHours, titleSimilarityThreshold } = config.clustering;
  const sorted = [...signals].sort(
    (a, b) => (Date.parse(a.publishedAt ?? 0) || 0) - (Date.parse(b.publishedAt ?? 0) || 0)
  );
  const tokens = new Map(sorted.map((s) => [s.id, titleTokens(s.title)]));

  const parent = new Map(sorted.map((s) => [s.id, s.id]));
  const find = (x) => {
    while (parent.get(x) !== x) {
      parent.set(x, parent.get(parent.get(x)));
      x = parent.get(x);
    }
    return x;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  for (let i = 0; i < sorted.length; i += 1) {
    const a = sorted[i];
    const aTime = Date.parse(a.publishedAt ?? 0) || 0;
    for (let j = i + 1; j < sorted.length; j += 1) {
      const b = sorted[j];
      const gapHours = ((Date.parse(b.publishedAt ?? 0) || 0) - aTime) / 36e5;
      if (gapHours > windowHours) break; // sorted by time, gap only grows
      if (jaccard(tokens.get(a.id), tokens.get(b.id)) >= titleSimilarityThreshold) union(a.id, b.id);
    }
  }

  const groups = new Map();
  for (const signal of sorted) {
    const root = find(signal.id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(signal);
  }

  const clusters = [];
  const clusterIdBySignal = new Map();
  for (const members of groups.values()) {
    // Anchor the cluster id on the earliest member so the id stays stable as
    // later coverage of the same event joins the cluster.
    const id = `clu_${sha1(members[0].id).slice(0, 12)}`;
    const lead = members.reduce(
      (best, s) => (s.importanceScore > best.importanceScore ? s : best),
      members[0]
    );
    for (const m of members) clusterIdBySignal.set(m.id, id);
    clusters.push({
      id,
      title: lead.title,
      leadId: lead.id,
      memberIds: members.map((m) => m.id),
      tags: [...new Set(members.flatMap((m) => m.tags))],
      sources: [...new Set(members.map((m) => m.source))],
      size: members.length,
      importance: round2(Math.max(...members.map((m) => m.importanceScore))),
      novelty: round2(Math.max(...members.map((m) => m.noveltyScore))),
      firstSeenAt: members[0].publishedAt,
      latestAt: members[members.length - 1].publishedAt,
    });
  }

  clusters.sort(
    (a, b) => b.importance - a.importance
      || String(b.latestAt ?? '').localeCompare(String(a.latestAt ?? ''))
  );

  return {
    clusters,
    signals: signals.map((s) => ({ ...s, clusterId: clusterIdBySignal.get(s.id) ?? null })),
  };
}
