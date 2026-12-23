import allExplainers from '../explainers';

// Keyword index mapping each explainer slug to the terms that should surface it
// when reading a related news article. Keep terms lowercase and specific —
// short common words would cause false positives. Matching requires >= 2 hits.
export const EXPLAINER_KEYWORD_INDEX = {
  'how-chatgpt-works': ['chatgpt', 'gpt', 'openai', 'llm', 'language model', 'chatbot'],
  'tokens-and-next-word-prediction': ['token', 'tokens', 'tokenization', 'prediction', 'embedding', 'next word'],
  'attention-and-transformers': ['attention', 'transformer', 'transformers', 'architecture', 'self-attention'],
  'rag-retrieval-augmented-generation': ['rag', 'retrieval', 'augmented', 'vector', 'embedding', 'context window'],
  'ai-agents-and-tools': ['agent', 'agents', 'tool use', 'function calling', 'autonomous', 'agentic'],
  'react-re-renders-visualized': ['react', 're-render', 'rerender', 'memo', 'usememo', 'hooks', 'usestate'],
  'javascript-event-loop': ['event loop', 'callback', 'microtask', 'settimeout', 'asynchronous', 'javascript'],
  'promises-and-async-await': ['promise', 'promises', 'async', 'await', 'asynchronous'],
  'react-vs-vue-mental-models': ['react', 'vue', 'framework', 'reactivity', 'frontend framework'],
  'cursor-and-claude-for-developers': ['cursor', 'claude', 'copilot', 'ai coding', 'code assistant', 'anthropic'],
  'frontend-pr-review-checklist': ['pull request', 'code review', 'pr review', 'checklist', 'merge request'],
  'color-systems-for-developers': ['color', 'hsl', 'rgb', 'oklch', 'palette', 'contrast'],
  'custom-color-palette-case-study': ['color palette', 'design system', 'brand color', 'design tokens'],
  'vue-2-to-3-migration-simplified': ['vue', 'migration', 'composition api', 'vue 3', 'vuex'],
  'mixture-of-experts': ['mixture of experts', 'mixture-of-experts', 'moe', 'active parameters', 'sparse model'],
  'core-web-vitals': ['core web vitals', 'lcp', 'cls', 'page speed', 'lighthouse'],
  'browser-rendering-pipeline': ['rendering engine', 'chromium', 'webkit', 'blink', 'render-blocking'],
  'why-portfolio-projects-look-like-toys': ['portfolio', 'side project', 'junior developer', 'hiring', 'resume'],
};

const EXPLAINER_ROUTE = (slug) => `/explained/${slug}`;

/**
 * Match a news article to relevant explainers by keyword overlap.
 * Requires >= 2 keyword matches against the article title + description.
 * @param {object} article
 * @returns {{ slug: string, title: string, route: string }[]}
 */
export function matchExplainers(article) {
  if (!article) return [];
  const text = `${article.title ?? ''} ${article.description ?? ''}`.toLowerCase();
  if (!text.trim()) return [];

  const matches = [];
  for (const [slug, keywords] of Object.entries(EXPLAINER_KEYWORD_INDEX)) {
    let hits = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) hits += 1;
      if (hits >= 2) break;
    }
    if (hits >= 2) {
      const explainer = allExplainers.find((e) => e.slug === slug);
      if (explainer) {
        matches.push({ slug, title: explainer.title, route: EXPLAINER_ROUTE(slug) });
      }
    }
  }
  return matches.slice(0, 2);
}
