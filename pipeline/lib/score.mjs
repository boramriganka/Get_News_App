// Relevance scoring. Importance blends three things:
//  - topic relevance, weighted toward the site identity (React, Vue, JS/TS,
//    browser internals, performance, design systems, AI tooling/papers/agents)
//  - source credibility from the registry
//  - external signal (HN points, log-scaled). Official feeds carry no vote
//    count, so their credibility stands in — a framework release is notable
//    by virtue of where it was published.
// Novelty is 1 minus the best title similarity against strictly older
// signals, so the first report of a story keeps full novelty.

import { clamp01, jaccard, round2, titleTokens } from './util.mjs';

export function relevanceScore(signal, config) {
  const weightByTopic = new Map(config.topics.map((t) => [t.id, t.weight]));
  const sum = signal.tags.reduce((acc, id) => acc + (weightByTopic.get(id) ?? 0), 0);
  return clamp01(sum / config.scoring.relevanceSaturation);
}

export function externalSignalScore(signal, config) {
  if (signal.externalScore == null) return signal.sourceCredibility;
  return clamp01(Math.log10(signal.externalScore + 1) / config.scoring.externalScoreLog10Cap);
}

export function importanceScore(signal, config) {
  const { relevanceWeight, credibilityWeight, externalWeight } = config.scoring;
  return round2(clamp01(
    relevanceWeight * relevanceScore(signal, config)
    + credibilityWeight * signal.sourceCredibility
    + externalWeight * externalSignalScore(signal, config)
  ));
}

export function scoreAll(signals, config) {
  const tokens = new Map(signals.map((s) => [s.id, titleTokens(s.title)]));
  return signals.map((signal) => {
    const mine = tokens.get(signal.id);
    const myTime = Date.parse(signal.publishedAt ?? 0) || 0;
    let maxSimilarity = 0;
    for (const other of signals) {
      if (other.id === signal.id) continue;
      if ((Date.parse(other.publishedAt ?? 0) || 0) >= myTime) continue;
      const similarity = jaccard(mine, tokens.get(other.id));
      if (similarity > maxSimilarity) maxSimilarity = similarity;
      if (maxSimilarity >= 0.999) break;
    }
    return {
      ...signal,
      importanceScore: importanceScore(signal, config),
      noveltyScore: round2(1 - maxSimilarity),
      status: signal.status === 'new' ? 'scored' : signal.status,
    };
  });
}
