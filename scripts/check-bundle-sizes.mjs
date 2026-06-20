// Bundle size audit — fails if any chunk exceeds its budget.
// Budgets are set generously to accommodate the current codebase while
// preventing accidental regressions (e.g. importing a heavy library).
import { readdirSync, statSync } from 'fs';
import { join } from 'path';

const BUDGETS = {
  // Client bundles
  'build/client/assets': {
    // Main app chunk (catchall) — 1.5 MB ceiling; target is < 1 MB after splitting
    perChunkMaxKB: 1536,
    // Total client JS budget
    totalMaxKB: 3000,
    ext: '.js',
  },
};

let failed = false;

for (const [dir, { perChunkMaxKB, totalMaxKB, ext }] of Object.entries(BUDGETS)) {
  let files;
  try {
    files = readdirSync(dir);
  } catch {
    console.warn(`[bundle-sizes] Directory ${dir} not found — skipping`);
    continue;
  }

  const jsFiles = files.filter((f) => f.endsWith(ext));
  let totalKB = 0;
  for (const f of jsFiles) {
    const kb = Math.round(statSync(join(dir, f)).size / 1024);
    totalKB += kb;
    if (kb > perChunkMaxKB) {
      console.error(`[bundle-sizes] FAIL ${f}: ${kb} kB > limit ${perChunkMaxKB} kB`);
      failed = true;
    }
  }
  console.log(`[bundle-sizes] ${dir}: total ${totalKB} kB across ${jsFiles.length} files`);
  if (totalKB > totalMaxKB) {
    console.error(`[bundle-sizes] FAIL total ${totalKB} kB > limit ${totalMaxKB} kB`);
    failed = true;
  }
}

if (failed) {
  console.error('[bundle-sizes] One or more budgets exceeded.');
  process.exit(1);
}

console.log('[bundle-sizes] All budgets OK');
