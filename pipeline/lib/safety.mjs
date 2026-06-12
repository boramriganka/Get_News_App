// Auto-publish safety gate. Publishing without a human in the loop is the
// riskiest thing this system does, so the gate fails closed: any reason at
// all routes the post to the editorial queue instead.
//
// Auto-publishing is only ever considered for short "signal" notes and the
// daily briefing, and only when the post:
//   - includes source attribution and links to the originals
//   - does not copy source text (12-word verbatim window check)
//   - is clearly marked as generated
//   - stays within length caps (a low-risk summary, not an article)
//   - contains no risky-topic terms that need human verification

import { normalizedWords } from './util.mjs';

function postText(post) {
  const parts = [];
  for (const block of post.blocks ?? []) {
    if (typeof block.content === 'string') parts.push(block.content);
    if (Array.isArray(block.items)) {
      for (const item of block.items) {
        parts.push(typeof item === 'string' ? item : `${item.title ?? ''} ${item.text ?? ''}`);
      }
    }
    if (Array.isArray(block.sections)) {
      for (const s of block.sections) parts.push(`${s.heading ?? ''} ${s.content ?? ''}`);
    }
  }
  return parts.join(' ');
}

const COPY_WINDOW_WORDS = 12;

export function autoPublishGate(post, relatedSignals, config, { enabled = true } = {}) {
  const cfg = config.autoPublish;
  const reasons = [];

  if (!enabled || !cfg.enabled) reasons.push('auto-publish is disabled');
  if (!cfg.allowedTypes.includes(post.type)) reasons.push(`type "${post.type}" always requires human review`);
  if (post.generated !== true) reasons.push('post is not marked as generated');

  const sourcesBlock = (post.blocks ?? []).find((b) => b.type === 'sources');
  const attribution = [...(post.sources ?? []), ...((sourcesBlock && sourcesBlock.items) || [])];
  if (attribution.length === 0) reasons.push('missing source attribution');
  if (!attribution.every((s) => /^https?:\/\//.test(s?.url ?? ''))) reasons.push('a source is missing its link');

  for (const block of post.blocks ?? []) {
    if (typeof block.content === 'string' && block.content.length > cfg.maxSummaryChars) {
      reasons.push(`block "${block.type}" exceeds ${cfg.maxSummaryChars} chars — too long for an unreviewed note`);
    }
    if (Array.isArray(block.items) && block.type !== 'sources') {
      if (block.items.length > cfg.maxItemsPerBlock) {
        reasons.push(`block "${block.type}" has more than ${cfg.maxItemsPerBlock} items`);
      }
      for (const item of block.items) {
        const text = typeof item === 'string' ? item : `${item.title ?? ''} ${item.text ?? ''}`;
        if (text.length > cfg.maxItemChars) {
          reasons.push(`an item in "${block.type}" exceeds ${cfg.maxItemChars} chars`);
          break;
        }
      }
    }
  }

  // Verbatim-copy check: no 12-word window from any source snippet may
  // appear in the generated text. Summaries must be original sentences.
  const ours = normalizedWords(postText(post)).join(' ');
  outer: for (const signal of relatedSignals ?? []) {
    const words = normalizedWords(signal.rawSnippet);
    for (let i = 0; i + COPY_WINDOW_WORDS <= words.length; i += 1) {
      if (ours.includes(words.slice(i, i + COPY_WINDOW_WORDS).join(' '))) {
        reasons.push(`copies text from "${signal.title}" — rewrite as an original summary`);
        break outer;
      }
    }
  }

  const haystack = `${post.title} ${postText(post)}`.toLowerCase();
  const risky = cfg.riskyTerms.find((term) => haystack.includes(term.toLowerCase()));
  if (risky) reasons.push(`mentions "${risky}" — claims like this need human verification`);

  return { ok: reasons.length === 0, reasons };
}
