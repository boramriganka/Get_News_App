import allExplainers from '../explainers';

// Words in a news story that an explainer on this site can explain. Specific
// on purpose: a wrong link is worse than none, so product names are matched
// with their capitals and ambiguous words ("agent", "transformer", "cursor")
// only count inside a longer phrase.
const TERMS = [
  [/\bChatGPT\b/, 'how-chatgpt-works'],
  [/\b(?:[Ll]arge [Ll]anguage [Mm]odels?|LLMs?)\b/, 'tokens-and-next-word-prediction'],
  [/\b(?:AI agents?|agentic AI)\b/i, 'ai-agents-and-tools'],
  [/\b(?:retrieval[- ]augmented generation)\b/i, 'rag-retrieval-augmented-generation'],
  [/\b(?:transformer models?|attention mechanisms?)\b/i, 'attention-and-transformers'],
  [/\b(?:AI coding (?:tools?|assistants?)|GitHub Copilot|Claude Code)\b/i, 'cursor-and-claude-for-developers'],
  [/\b(?:event loop)\b/i, 'javascript-event-loop'],
  [/\bReact (?:components?|apps?|developers?|hooks?|library|framework)\b/, 'react-re-renders-visualized'],
  [/\bVue(?:\.js| 3)\b/, 'vue-2-to-3-migration-simplified'],
  [/\bprompt injections?\b/i, 'agent-safety'],
  [/\bKV cache\b/, 'kv-cache-and-batching'],
  [/\b(?:model quantization|quantized models?)\b/i, 'quantization'],
  [/\bLoRA\b/, 'fine-tuning-and-lora'],
  [/\b[Mm]ixture[- ]of[- ][Ee]xperts\b/, 'mixture-of-experts'],
  [/\bCore Web Vitals\b/, 'core-web-vitals'],
  [/\bFigma\b/, 'figma-canva-infinite-canvas'],
];

const published = new Set(allExplainers.map((e) => e.slug));

/**
 * Split text into plain strings and links. Each explainer is linked at its
 * first mention only, and never more than `max` times in one text.
 * Pass the same `seen` set for every paragraph of a story to keep that promise
 * across the whole of it.
 * @returns {(string | { text: string, slug: string })[]}
 */
export function linkTerms(text, max = 2, seen = new Set()) {
  if (!text) return [];
  const hits = [];
  for (const [pattern, slug] of TERMS) {
    const m = !seen.has(slug) && published.has(slug) && pattern.exec(text);
    if (m) hits.push({ start: m.index, end: m.index + m[0].length, text: m[0], slug });
  }
  hits.sort((a, b) => a.start - b.start);

  const parts = [];
  let at = 0;
  let used = 0;
  for (const h of hits) {
    if (h.start < at || used === max) continue;
    if (h.start > at) parts.push(text.slice(at, h.start));
    parts.push({ text: h.text, slug: h.slug });
    seen.add(h.slug);
    at = h.end;
    used += 1;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}

export default linkTerms;
