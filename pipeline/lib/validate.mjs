// Post validation. Generated posts are structured JSON that maps onto a
// fixed set of approved editorial UI blocks — the AI never emits components.
// Unknown block types fail validation (and the renderer also ignores them),
// so the system fails closed on both ends.

const isNonEmptyString = (v, max = Infinity) =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max;

const isHttpUrl = (v) => typeof v === 'string' && /^https?:\/\//.test(v);

function validSourceItem(item) {
  return item && typeof item === 'object'
    && isNonEmptyString(item.title, 300)
    && isHttpUrl(item.url)
    && (item.source == null || isNonEmptyString(item.source, 120));
}

function contentBlock(block, errors, label) {
  if (!isNonEmptyString(block.content, 2000)) errors.push(`${label}: "content" must be a non-empty string (max 2000 chars)`);
}

function itemsBlock(block, errors, label) {
  if (!Array.isArray(block.items) || block.items.length < 1 || block.items.length > 12) {
    errors.push(`${label}: "items" must be an array of 1–12 entries`);
    return;
  }
  if (!block.items.every((it) => isNonEmptyString(it, 500))) {
    errors.push(`${label}: every item must be a non-empty string (max 500 chars)`);
  }
}

function sourcesBlock(block, errors, label) {
  if (!Array.isArray(block.items) || block.items.length < 1 || block.items.length > 20) {
    errors.push(`${label}: "items" must be an array of 1–20 sources`);
    return;
  }
  if (!block.items.every(validSourceItem)) {
    errors.push(`${label}: every source needs a title and an http(s) url`);
  }
}

function timelineBlock(block, errors, label) {
  if (!Array.isArray(block.items) || block.items.length < 1 || block.items.length > 20) {
    errors.push(`${label}: "items" must be an array of 1–20 entries`);
    return;
  }
  if (!block.items.every((it) => it && isNonEmptyString(it.date, 60) && isNonEmptyString(it.text, 400))) {
    errors.push(`${label}: every entry needs "date" and "text"`);
  }
}

function codeBlock(block, errors, label) {
  if (!isNonEmptyString(block.content, 4000)) errors.push(`${label}: "content" must be a non-empty string (max 4000 chars)`);
  if (block.language != null && !isNonEmptyString(block.language, 40)) errors.push(`${label}: "language" must be a short string`);
}

function comparisonTableBlock(block, errors, label) {
  if (!Array.isArray(block.columns) || block.columns.length < 2 || !block.columns.every((c) => isNonEmptyString(c, 80))) {
    errors.push(`${label}: "columns" must be 2+ short strings`);
    return;
  }
  const width = block.columns.length;
  if (!Array.isArray(block.rows) || block.rows.length < 1
    || !block.rows.every((r) => Array.isArray(r) && r.length === width && r.every((c) => typeof c === 'string' && c.length <= 300))) {
    errors.push(`${label}: "rows" must be arrays of ${width} strings`);
  }
}

function paperBreakdownBlock(block, errors, label) {
  if (!Array.isArray(block.sections) || block.sections.length < 1 || block.sections.length > 10) {
    errors.push(`${label}: "sections" must be an array of 1–10 entries`);
    return;
  }
  if (!block.sections.every((s) => s && isNonEmptyString(s.heading, 120) && isNonEmptyString(s.content, 2000))) {
    errors.push(`${label}: every section needs "heading" and "content"`);
  }
}

function interactiveExplainerBlock(block, errors, label) {
  if (!isNonEmptyString(block.content, 1000)) errors.push(`${label}: "content" must be a non-empty string`);
  if (block.labId != null && !isNonEmptyString(block.labId, 80)) errors.push(`${label}: "labId" must be a short string`);
}

// The complete registry of approved editorial blocks. Adding a block type is
// a code change here and in src/components/radar/blocks/BlockRenderer.js —
// never something a model can do on its own.
export const BLOCK_VALIDATORS = {
  summary: contentBlock,
  whyItMatters: itemsBlock,
  developerImpact: itemsBlock,
  checklist: itemsBlock,
  sources: sourcesBlock,
  timeline: timelineBlock,
  code: codeBlock,
  comparisonTable: comparisonTableBlock,
  architectureNote: contentBlock,
  paperBreakdown: paperBreakdownBlock,
  interactiveExplainer: interactiveExplainerBlock,
};

export const POST_STATUSES = ['draft', 'needsReview', 'published', 'rejected'];

export function validatePost(post, config) {
  const errors = [];
  if (!post || typeof post !== 'object') return { ok: false, errors: ['post must be an object'] };

  if (!isNonEmptyString(post.id, 60)) errors.push('missing id');
  if (!config.postTypes.includes(post.type)) errors.push(`unknown post type "${post.type}"`);
  if (!isNonEmptyString(post.title, 220)) errors.push('title must be a non-empty string (max 220 chars)');
  if (!isNonEmptyString(post.dek, 320)) errors.push('dek must be a non-empty string (max 320 chars)');
  if (!POST_STATUSES.includes(post.status)) errors.push(`unknown status "${post.status}"`);
  if (post.generated !== true && post.generated !== false) errors.push('generated flag must be boolean');
  if (!Array.isArray(post.tags) || !post.tags.every((t) => isNonEmptyString(t, 60))) errors.push('tags must be strings');
  if (!Array.isArray(post.sources) || !post.sources.every(validSourceItem)) errors.push('sources must be {title, url} items');

  if (!Array.isArray(post.blocks) || post.blocks.length < 1 || post.blocks.length > 20) {
    errors.push('blocks must be an array of 1–20 entries');
  } else {
    post.blocks.forEach((block, i) => {
      if (!block || typeof block !== 'object' || typeof block.type !== 'string') {
        errors.push(`block ${i}: malformed`);
        return;
      }
      const validator = BLOCK_VALIDATORS[block.type];
      if (!validator) {
        errors.push(`block ${i}: unknown block type "${block.type}" (not in the approved registry)`);
        return;
      }
      validator(block, errors, `block ${i} (${block.type})`);
    });
  }

  return { ok: errors.length === 0, errors };
}
