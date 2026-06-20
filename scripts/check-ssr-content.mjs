// Verify that SSR routes return meaningful HTML content — not an empty shell.
// Each route is checked for the presence of key content tokens that should be
// present in the initial server-rendered HTML (not JS-dependent).
import { createRequestHandler } from 'react-router';
import { findServerBundle } from './find-server-bundle.mjs';

const bundlePath = findServerBundle();
console.log('[ssr-content] Using bundle:', bundlePath);
const build = await import(bundlePath);
const handler = createRequestHandler(build, 'production');

const CHECKS = [
  {
    route: '/',
    tokens: ['Journal', 'Technology', 'Explainers', 'Newsroom'],
    description: 'Homepage has brand copy',
  },
  {
    route: '/blog',
    tokens: ['Blog', 'Essay', 'Journal'],
    description: 'Blog home has content',
  },
  {
    route: '/library/saved',
    tokens: ['Journal', 'Library'],
    description: 'Library renders (noindex — client-only)',
  },
];

let failed = 0;

for (const { route, tokens, description } of CHECKS) {
  const res = await handler(new Request('http://localhost' + route));
  const html = await res.text();

  if (res.status !== 200) {
    console.error(`[ssr-content] FAIL ${route}: status ${res.status}`);
    failed++;
    continue;
  }

  const missing = tokens.filter((t) => !html.includes(t));
  if (missing.length > 0) {
    console.error(`[ssr-content] FAIL ${route}: missing "${missing.join('", "')}" (${description})`);
    failed++;
  } else {
    console.log(`[ssr-content] OK ${route}: ${description}`);
  }
}

if (failed > 0) {
  console.error(`[ssr-content] ${failed} check(s) failed`);
  process.exit(1);
}

console.log('[ssr-content] All SSR content checks passed');
