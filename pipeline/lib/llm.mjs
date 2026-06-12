// Optional local-LLM step — free and local only, no paid APIs.
//
// By default no model runs at all: the deterministic template in draft.mjs
// produces every draft (this is what CI uses). If you run Ollama locally
// (https://ollama.com — free, models run on your machine), opt in with:
//
//   RADAR_LLM=ollama npm run radar:drafts
//
// The model is only ever asked for structured draft content (summary +
// bullet items) constrained by a JSON schema — never components, never
// auto-published prose. Anything that fails validation falls back to the
// template, so an unreachable Ollama, a missing model, or a bad generation
// all degrade gracefully.

const OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    summary: {
      type: 'string',
      description: 'Two to three original sentences describing what happened and the so-what. No hype, no copied source text, no URLs.',
    },
    whyItMatters: {
      type: 'array',
      items: { type: 'string' },
      description: 'One to three short reasons this matters to a working frontend/AI engineer. No URLs.',
    },
    developerImpact: {
      type: 'array',
      items: { type: 'string' },
      description: 'One to three concrete actions a developer should take or check. No URLs.',
    },
    checklist: {
      type: 'array',
      items: { type: 'string' },
      description: 'Optional: up to four checklist items if the story implies migration or adoption steps. Empty array otherwise.',
    },
  },
  required: ['summary', 'whyItMatters', 'developerImpact', 'checklist'],
};

const SYSTEM_PROMPT = [
  'You draft short, source-grounded signal notes for a personal engineering site (frontend, JavaScript, AI).',
  'You only know what is in the provided titles and snippets. Never invent facts, numbers, or quotes beyond them.',
  'Write original sentences — never reuse a snippet’s wording. Never include URLs; attribution is handled separately.',
  'Tone: a sharp engineer’s field note. No marketing language, no "exciting", no exclamation marks.',
  'If the sources are too thin to say anything substantive, keep the summary to one cautious sentence about what was announced and by whom.',
  'Respond with JSON only.',
].join(' ');

const itemOk = (s, max) => typeof s === 'string' && s.trim().length > 0 && s.length <= max && !/https?:\/\//i.test(s);

function validateLlmBlocks(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;
  const { summary, whyItMatters, developerImpact, checklist } = parsed;
  if (!itemOk(summary, 650)) return null;
  const lists = [whyItMatters, developerImpact, checklist];
  if (!lists.every(Array.isArray)) return null;
  if (whyItMatters.length < 1 || whyItMatters.length > 3) return null;
  if (developerImpact.length < 1 || developerImpact.length > 3) return null;
  if (checklist.length > 4) return null;
  if (![...whyItMatters, ...developerImpact, ...checklist].every((s) => itemOk(s, 280))) return null;
  return {
    summary: summary.trim(),
    whyItMatters: whyItMatters.map((s) => s.trim()),
    developerImpact: developerImpact.map((s) => s.trim()),
    checklist: checklist.map((s) => s.trim()),
  };
}

export async function generateLlmBlocks({ cluster, members, config }) {
  if (process.env.RADAR_LLM !== 'ollama') return null;

  const llmConfig = config.drafting.llm;
  const host = (process.env.OLLAMA_HOST || llmConfig.host).replace(/\/$/, '');
  const model = process.env.RADAR_LLM_MODEL || llmConfig.model;

  const sourceLines = members.slice(0, 6).map((m) => {
    const snippet = m.rawSnippet ? ` — snippet: ${m.rawSnippet}` : '';
    return `- [${m.sourceName}] ${m.title}${snippet}`;
  });
  const userPrompt = [
    `Story cluster: ${cluster.title}`,
    `Topics: ${cluster.tags.join(', ') || 'general engineering'}`,
    `Sources (${members.length}):`,
    ...sourceLines,
    '',
    'Write the structured signal note as JSON with keys: summary, whyItMatters, developerImpact, checklist.',
  ].join('\n');

  try {
    const res = await fetch(`${host}/api/chat`, {
      method: 'POST',
      signal: AbortSignal.timeout(llmConfig.timeoutMs ?? 120000),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: OUTPUT_SCHEMA, // Ollama structured outputs (constrained decoding)
        options: { temperature: 0.3, num_predict: llmConfig.numPredict ?? 1024 },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    const validated = validateLlmBlocks(JSON.parse(data?.message?.content ?? 'null'));
    if (!validated) {
      console.warn(`[radar] local model output failed validation for cluster ${cluster.id} — using template`);
      return null;
    }
    return { ...validated, model: `ollama:${model}` };
  } catch (error) {
    console.warn(`[radar] local model unavailable for cluster ${cluster.id} (${error.message}) — using template`);
    return null;
  }
}

export { validateLlmBlocks };
