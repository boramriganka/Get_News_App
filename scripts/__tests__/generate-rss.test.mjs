/**
 * Tests for the build-time RSS/Atom generator.
 * Run with:  node --test scripts/__tests__/generate-rss.test.mjs
 *
 * These assert the SITE_URL env-var behaviour (feeds must point at the
 * production origin, not the old GitHub Pages URL) and that both feeds are
 * well-formed and non-empty.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..', '..');
const GEN = resolve(ROOT, 'scripts', 'generate-rss.mjs');

// Run the generator in an isolated copy of the repo so it never clobbers the
// real public/rss.xml, then read the feeds it emitted there.
function runGenerator(env) {
  const work = mkdtempSync(resolve(tmpdir(), 'rss-test-'));
  try {
    cpSync(resolve(ROOT, 'scripts'), resolve(work, 'scripts'), { recursive: true });
    cpSync(resolve(ROOT, 'src'), resolve(work, 'src'), { recursive: true });
    const script = resolve(work, 'scripts', 'generate-rss.mjs');
    execFileSync(process.execPath, [script], { env: { ...process.env, ...env }, stdio: 'pipe' });
    return {
      rss: readFileSync(resolve(work, 'public', 'rss.xml'), 'utf8'),
      atom: readFileSync(resolve(work, 'public', 'atom.xml'), 'utf8'),
    };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

test('defaults to the production origin when SITE_URL is unset', () => {
  const { rss, atom } = runGenerator({ SITE_URL: '' });
  assert.match(rss, /journalofficial\.com\/blog/);
  assert.match(atom, /journalofficial\.com\/blog/);
  // The old GitHub Pages URL must not leak back in.
  assert.doesNotMatch(rss, /github\.io/);
});

test('honours the SITE_URL env var for self/atom links and item links', () => {
  const { rss, atom } = runGenerator({ SITE_URL: 'https://example.test' });
  assert.match(rss, /<atom:link href="https:\/\/example\.test\/rss\.xml"/);
  assert.match(rss, /<link>https:\/\/example\.test\/blog\//);
  assert.match(atom, /href="https:\/\/example\.test\/atom\.xml"/);
});

test('emits well-formed RSS 2.0 and Atom 1.0 with at least one item', () => {
  const { rss, atom } = runGenerator({ SITE_URL: 'https://example.test' });
  assert.match(rss, /<rss version="2\.0"/);
  assert.match(rss, /<item>/);
  assert.match(atom, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(atom, /<entry>/);
});
