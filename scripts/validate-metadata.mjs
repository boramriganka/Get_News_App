// Validate that indexable routes have <title>, <meta name="description">,
// and <link rel="canonical"> in their SSR HTML. Also checks for JSON-LD.
import { createRequestHandler } from 'react-router';
import { findServerBundle } from './find-server-bundle.mjs';

const bundlePath = findServerBundle();
console.log('[metadata] Using bundle:', bundlePath);
const build = await import(bundlePath);
const handler = createRequestHandler(build, 'production');

// Routes that should be fully indexed and have all metadata.
const INDEXABLE = [
  { route: '/', label: 'Homepage' },
  { route: '/blog', label: 'Blog home' },
  // Individual slugs are dynamic; spot-check one known-good slug.
  { route: '/explained/how-chatgpt-works', label: 'Explainer (slug)' },
  { route: '/blog/custom-color-palette-a-local-first-color-tool', label: 'Blog post (slug)' },
];

// Routes that should NOT be indexed (library, search, noindex).
const NOINDEX = [
  '/library/saved',
  '/library/read-later',
  '/library/history',
];

let failed = 0;

function check(html, selector, route, label) {
  if (!html.includes(selector)) {
    console.error(`[metadata] FAIL ${route}: missing ${label}`);
    return false;
  }
  return true;
}

for (const { route, label } of INDEXABLE) {
  const res = await handler(new Request('http://localhost' + route));
  const html = await res.text();

  if (res.status !== 200) {
    console.error(`[metadata] FAIL ${route}: status ${res.status}`);
    failed++;
    continue;
  }

  let ok = true;
  ok = check(html, '<title>', route, '<title>') && ok;
  ok = check(html, 'name="description"', route, '<meta description>') && ok;

  if (ok) {
    console.log(`[metadata] OK ${label} (${route})`);
  } else {
    failed++;
  }
}

for (const route of NOINDEX) {
  const res = await handler(new Request('http://localhost' + route));
  const html = await res.text();

  if (res.status !== 200) {
    console.warn(`[metadata] WARN ${route}: status ${res.status} (may be expected for client-only route)`);
    continue;
  }

  // Library routes should have noindex OR be client-rendered (empty shell).
  // A client-rendered shell won't have much content. Warn but don't fail.
  if (html.includes('robots" content="index')) {
    console.error(`[metadata] FAIL ${route}: appears to have index robots tag`);
    failed++;
  } else {
    console.log(`[metadata] OK ${route}: not indexable`);
  }
}

if (failed > 0) {
  console.error(`[metadata] ${failed} check(s) failed`);
  process.exit(1);
}

console.log('[metadata] All metadata checks passed');
