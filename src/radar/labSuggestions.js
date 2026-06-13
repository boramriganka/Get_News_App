// AI Lab connection: when a signal touches LLMs, papers, agents, or model
// architecture, suggest a lab explainer — or link to an existing evergreen
// essay. Mapping lives in config.json → labSuggestions; "planned" labs are
// shown as such and never link anywhere that 404s.

import config from './config.json';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Same boundary rule as the pipeline's topic matcher: non-alphanumeric
// edges plus optional plural, so "rag" doesn't fire inside "storage".
const matches = (haystack, keyword) =>
  new RegExp(`(^|[^a-z0-9])${escapeRegex(keyword.toLowerCase())}(s|es)?([^a-z0-9]|$)`, 'i').test(haystack);

export function suggestLabs({ title = '', tags = [], extra = '' }, limit = 3) {
  const haystack = `${title} ${tags.join(' ')} ${extra}`.toLowerCase();
  return config.labSuggestions
    .filter((lab) => lab.match.some((k) => matches(haystack, k)))
    .slice(0, limit);
}
