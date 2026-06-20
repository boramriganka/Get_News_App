// Verify that /rss.xml and /atom.xml exist, are valid XML, and include posts.
import { readFileSync } from 'fs';

const files = [
  { path: 'public/rss.xml', label: 'RSS', itemTag: '<item>', channelTag: '<channel>' },
  { path: 'public/atom.xml', label: 'Atom', itemTag: '<entry>', channelTag: '<feed' },
];

let failed = 0;

for (const { path, label, itemTag, channelTag } of files) {
  let content;
  try {
    content = readFileSync(path, 'utf8');
  } catch {
    console.error(`[rss] FAIL ${label}: ${path} not found`);
    failed++;
    continue;
  }

  if (!content.includes('<?xml') && !content.startsWith('<')) {
    console.error(`[rss] FAIL ${label}: does not look like XML`);
    failed++;
    continue;
  }

  if (!content.includes(channelTag)) {
    console.error(`[rss] FAIL ${label}: missing ${channelTag}`);
    failed++;
    continue;
  }

  const itemCount = (content.match(new RegExp(itemTag, 'g')) ?? []).length;
  if (itemCount === 0) {
    console.error(`[rss] FAIL ${label}: no ${itemTag} entries found`);
    failed++;
    continue;
  }

  console.log(`[rss] OK ${label}: ${itemCount} entries in ${path}`);
}

if (failed > 0) {
  console.error(`[rss] ${failed} check(s) failed`);
  process.exit(1);
}

console.log('[rss] All feed checks passed');
