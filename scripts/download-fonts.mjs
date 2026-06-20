// Download self-hosted fonts from Google Fonts CDN to public/fonts/.
// Runs as part of prebuild. Skips files that already exist (CI cache-friendly).
// Uses the Google Fonts CSS2 API to get real woff2 URLs per font variant.
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'fs';
import { resolve } from 'path';

const FONTS_DIR = resolve(new URL('..', import.meta.url).pathname, 'public/fonts');
mkdirSync(FONTS_DIR, { recursive: true });

// Fonts to download: [filename, CSS API request, unicode-range "latin"]
// Each variant maps to exactly one woff2 file — latin subset only.
const VARIANTS = [
  {
    file: 'fraunces-variable.woff2',
    // Variable font (wght 100–900, opsz 9–144, ital 0/1) — single file for all weights
    url: 'https://fonts.gstatic.com/s/fraunces/v33/6NUo8FyLNQOQZAnv9ZwNjucMHVn85Ni7emAe9lKqZTnDpToK9eN2Bg.woff2',
  },
  {
    file: 'newsreader-400.woff2',
    url: 'https://fonts.gstatic.com/s/newsreader/v20/cY9qfjOCX1hbuyalUrK49dLDKpuNEA.woff2',
  },
  {
    file: 'newsreader-400-italic.woff2',
    url: 'https://fonts.gstatic.com/s/newsreader/v20/cY9rfja1t6FcJH3pMApnP1bsBQ.woff2',
  },
  {
    file: 'jetbrains-mono-400.woff2',
    url: 'https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjOVmNeaAF.woff2',
  },
];

async function download(url, dest) {
  const res = await fetch(url, {
    headers: {
      // Identify as a woff2-capable browser so Google returns woff2
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = await res.arrayBuffer();
  writeFileSync(dest, Buffer.from(buf));
}

let downloaded = 0;
let skipped = 0;
let failed = 0;

for (const { file, url } of VARIANTS) {
  const dest = resolve(FONTS_DIR, file);
  if (existsSync(dest)) {
    // Validate it's not a cached error page (real woff2 starts with 'wOF2')
    const header = readFileSync(dest).slice(0, 4).toString('ascii');
    if (header === 'wOF2') {
      console.log(`[fonts] skip ${file} (already downloaded)`);
      skipped++;
      continue;
    }
    console.warn(`[fonts] ${file} exists but is invalid — re-downloading`);
  }

  try {
    console.log(`[fonts] downloading ${file}...`);
    await download(url, dest);
    // Validate the downloaded file
    const header = readFileSync(dest).slice(0, 4).toString('ascii');
    if (header !== 'wOF2') {
      throw new Error(`Downloaded file is not a valid woff2 (got: ${JSON.stringify(header)})`);
    }
    console.log(`[fonts] OK ${file}`);
    downloaded++;
  } catch (err) {
    console.error(`[fonts] WARN: failed to download ${file}: ${err.message}`);
    // Remove the invalid file so a failed download doesn't leave an HTML error page
    // where the browser expects a woff2, wasting a network round-trip.
    try { if (existsSync(dest)) rmSync(dest); } catch {}
    // Non-fatal: app falls back to Google Fonts CDN (via root.jsx <link>)
    failed++;
  }
}

console.log(`[fonts] ${downloaded} downloaded, ${skipped} skipped, ${failed} failed`);
if (failed > 0) {
  console.warn('[fonts] Some fonts could not be downloaded. Google Fonts CDN fallback will be used.');
}
