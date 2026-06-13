// Draft generation. Drafts are structured JSON mapped to approved blocks —
// deterministic templates by default, optionally upgraded by an LLM (see
// llm.mjs). Templates never copy source text: they describe the cluster
// (who reported it, how many sources, which beats) and leave the facts to
// the linked originals.

import { hoursAgo, nowIso, sha1, truncateAtWord } from './util.mjs';

// Editorial angle per topic, used by the template path for the
// why-it-matters and developer-impact blocks.
const TOPIC_ANGLES = {
  react: {
    why: 'Touches the React rendering pipeline, so assumptions baked into existing component patterns may shift.',
    impact: 'Skim the linked notes against your component patterns and React version before adopting anything.',
  },
  vue: {
    why: 'Changes in the Vue core or ecosystem tend to surface first as subtle reactivity or tooling differences.',
    impact: 'If you maintain a Vue app, scan the changelog for reactivity and SSR changes before upgrading.',
  },
  javascript: {
    why: 'Runtime and language changes move the baseline every JavaScript codebase quietly depends on.',
    impact: 'Check whether your Node/runtime version range is affected before this reaches production dependencies.',
  },
  typescript: {
    why: 'Compiler behavior changes can reclassify previously valid code, which shows up as CI noise first.',
    impact: 'Run your strictest tsconfig against the new version in a branch before bumping the toolchain.',
  },
  browser: {
    why: 'Engine-level changes alter the performance and compatibility ground truth under every frontend.',
    impact: 'Verify against real devices or traces rather than assuming the engine change is invisible.',
  },
  performance: {
    why: 'Performance characteristics shift under teams silently — the metrics move before anyone changes code.',
    impact: 'Re-run your Core Web Vitals or bundle budgets after adopting; do not trust the headline numbers.',
  },
  'design-systems': {
    why: 'Design-system and CSS shifts compound across every surface that consumes the tokens or components.',
    impact: 'Check the accessibility and theming implications before rolling into a shared component library.',
  },
  'ai-coding': {
    why: 'AI coding tools are changing the day-to-day shape of engineering work faster than team practices adapt.',
    impact: 'Trial it on a low-stakes repo first and compare against your current workflow before standardizing.',
  },
  llm: {
    why: 'Model and inference changes move the cost, latency, and capability envelope for anything built on LLMs.',
    impact: 'Re-baseline prompts, token budgets, and evals before swapping models or providers in production.',
  },
  agents: {
    why: 'Agent and tool-use patterns are converging on standards (like MCP) that will outlive individual products.',
    impact: 'Map this against your tool-calling architecture; favor patterns you can swap providers under.',
  },
  'ai-papers': {
    why: 'Papers signal where model capabilities head 6–12 months before they appear in products.',
    impact: 'Read the abstract and limitations section; treat benchmark claims as unverified until reproduced.',
  },
  'dev-productivity': {
    why: 'Tooling changes pay compound interest — small build or test improvements scale across every commit.',
    impact: 'Measure your current baseline first so the improvement claim can actually be checked.',
  },
  'web-platform': {
    why: 'Platform changes redefine what needs a framework or polyfill and what the browser now does for free.',
    impact: 'Check Baseline/interop status before shipping reliance on the new capability.',
  },
};

const GENERIC_ANGLE = {
  why: 'The radar scored this cluster high on relevance and source credibility for this site’s beats.',
  impact: 'Read the primary sources linked below; this note is a pointer, not the analysis.',
};

export function topicLabels(tagIds, config) {
  const byId = new Map(config.topics.map((t) => [t.id, t.label]));
  return tagIds.map((id) => byId.get(id)).filter(Boolean);
}

function sourceItems(members, max = 8) {
  const items = [];
  for (const m of members.slice(0, max)) {
    items.push({ title: m.title, url: m.url, source: m.sourceName });
    if (m.discussionUrl) {
      items.push({ title: `Discussion: ${truncateAtWord(m.title, 80)}`, url: m.discussionUrl, source: 'Hacker News' });
    }
  }
  return items.slice(0, 12);
}

function anglesFor(cluster, key, max = 3) {
  const angles = cluster.tags.map((t) => TOPIC_ANGLES[t]?.[key]).filter(Boolean);
  const unique = [...new Set(angles)];
  return (unique.length ? unique : [GENERIC_ANGLE[key]]).slice(0, max);
}

function templateSummary(cluster, members, config) {
  const lead = members.find((m) => m.id === cluster.leadId) ?? members[0];
  const labels = topicLabels(cluster.tags, config);
  const beat = labels.length ? labels.slice(0, 3).join(', ') : 'engineering';
  const spread = cluster.size === 1
    ? `a single-source story from ${lead.sourceName}`
    : `${cluster.size} related items across ${cluster.sources.length} source${cluster.sources.length === 1 ? '' : 's'}`;
  const votes = lead.externalScore != null ? ` It is drawing attention on Hacker News (${lead.externalScore} points).` : '';
  return `${lead.sourceName} published “${lead.title}”. The radar grouped this as ${spread} on the ${beat} beat.${votes} The linked originals carry the substance; this note is the pointer and the so-what.`;
}

export function makeSignalPost({ cluster, members, config, llmBlocks = null }) {
  const lead = members.find((m) => m.id === cluster.leadId) ?? members[0];
  const sources = sourceItems(members);
  const labels = topicLabels(cluster.tags, config);

  const blocks = [
    { type: 'summary', content: llmBlocks?.summary ?? templateSummary(cluster, members, config) },
    { type: 'whyItMatters', items: llmBlocks?.whyItMatters ?? anglesFor(cluster, 'why') },
    { type: 'developerImpact', items: llmBlocks?.developerImpact ?? anglesFor(cluster, 'impact') },
  ];
  if (llmBlocks?.checklist?.length) blocks.push({ type: 'checklist', items: llmBlocks.checklist });
  blocks.push({ type: 'sources', items: sources });

  return {
    id: `post_${sha1(`signal|${cluster.id}`).slice(0, 12)}`,
    type: 'signal',
    title: lead.title,
    dek: `Signal note · ${cluster.size} source${cluster.size === 1 ? '' : 's'} · importance ${cluster.importance} · generated draft`,
    sources,
    tags: cluster.tags,
    blocks,
    status: 'needsReview',
    generated: true,
    generator: llmBlocks?.model ?? 'template',
    clusterId: cluster.id,
    createdAt: nowIso(),
    publishedAt: null,
  };
}

const DEV_CHECKLIST_BASE = [
  'Read the linked originals — this digest is a map, not the territory.',
  'Check whether anything here touches a dependency you ship to production.',
  'File anything adoption-worthy as a spike ticket instead of upgrading on impulse.',
];

export function makeDailyBriefing({ dateStr, clusters, signals, config, maxClusters = 6 }) {
  const dayClusters = clusters
    .filter((c) => hoursAgo(c.latestAt) <= 24)
    .slice(0, maxClusters);
  const daySignals = signals.filter((s) => hoursAgo(s.publishedAt) <= 24);
  if (dayClusters.length === 0) return null;

  const signalsById = new Map(signals.map((s) => [s.id, s]));
  const sourceCount = new Set(daySignals.map((s) => s.source)).size;
  const beatCounts = new Map();
  for (const s of daySignals) for (const t of s.tags) beatCounts.set(t, (beatCounts.get(t) ?? 0) + 1);
  const topBeats = topicLabels(
    [...beatCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t),
    config
  );

  const summary = `The radar ingested ${daySignals.length} signal${daySignals.length === 1 ? '' : 's'} from ${sourceCount} source${sourceCount === 1 ? '' : 's'} in the last 24 hours.`
    + (topBeats.length ? ` The strongest activity sits on the ${topBeats.join(', ')} beat${topBeats.length === 1 ? '' : 's'}.` : '')
    + ` Below are the ${dayClusters.length} clusters that scored highest on relevance, credibility, and novelty.`;

  const whyItMatters = dayClusters.slice(0, 5).map((c) => {
    const labels = topicLabels(c.tags, config).slice(0, 2).join(', ') || 'engineering';
    return `${truncateAtWord(c.title, 120)} — ${c.size} source${c.size === 1 ? '' : 's'}, importance ${c.importance}, on the ${labels} beat.`;
  });

  const sources = dayClusters
    .map((c) => signalsById.get(c.leadId))
    .filter(Boolean)
    .map((s) => ({ title: s.title, url: s.url, source: s.sourceName }));

  const checklistExtras = [...new Set(
    dayClusters.flatMap((c) => c.tags).map((t) => TOPIC_ANGLES[t]?.impact).filter(Boolean)
  )].slice(0, 3);

  return {
    id: `post_${sha1(`briefing|${dateStr}`).slice(0, 12)}`,
    type: 'briefing',
    title: `Daily briefing — ${dateStr}`,
    dek: `The ${dayClusters.length} highest-signal clusters from the last 24 hours, with links to every original source.`,
    sources,
    tags: [...new Set(dayClusters.flatMap((c) => c.tags))],
    blocks: [
      { type: 'summary', content: summary },
      { type: 'whyItMatters', items: whyItMatters },
      { type: 'sources', items: sources },
      { type: 'checklist', items: [...DEV_CHECKLIST_BASE, ...checklistExtras].slice(0, 6) },
    ],
    status: 'needsReview',
    generated: true,
    generator: 'template',
    clusterId: null,
    digestDate: dateStr,
    createdAt: nowIso(),
    publishedAt: null,
  };
}
