#!/usr/bin/env node
// Editorial queue CLI — the human-approval step of the pipeline.
//
//   node pipeline/review.mjs list             show the queue
//   node pipeline/review.mjs approve <id>     publish a draft
//   node pipeline/review.mjs reject <id>      reject a draft
//
// Approving only flips the status locally; the change goes live when the
// data files are committed and pushed (Vercel redeploys from main).

import { PATHS, loadConfig, loadState, writeJson, capPosts } from './lib/store.mjs';
import { nowIso } from './lib/util.mjs';

const [, , command, postId] = process.argv;

function list() {
  const { posts } = loadState();
  const queue = posts.items.filter((p) => p.status === 'needsReview');
  if (queue.length === 0) {
    console.log('Editorial queue is empty.');
    return;
  }
  console.log(`Editorial queue — ${queue.length} draft(s) awaiting review:\n`);
  for (const post of queue) {
    console.log(`  ${post.id}  [${post.type}]  ${post.title}`);
    console.log(`      created ${post.createdAt}  ·  generator: ${post.generator}`);
    if (post.reviewReasons?.length) console.log(`      held because: ${post.reviewReasons.join('; ')}`);
    console.log('');
  }
  console.log('Approve with: npm run radar:approve -- <id>');
  console.log('Reject with:  npm run radar:reject -- <id>');
}

function setStatus(id, status) {
  if (!id) {
    console.error('Usage: node pipeline/review.mjs approve|reject <postId>');
    process.exit(2);
  }
  const config = loadConfig();
  const { posts } = loadState();
  const post = posts.items.find((p) => p.id === id);
  if (!post) {
    console.error(`No post with id "${id}".`);
    process.exit(1);
  }
  if (post.status !== 'needsReview' && post.status !== 'draft') {
    console.error(`Post "${id}" is "${post.status}", not awaiting review.`);
    process.exit(1);
  }

  post.status = status;
  if (status === 'published') {
    post.publishedAt = nowIso();
    post.autoPublished = false;
    post.reviewedAt = nowIso();
  } else {
    post.rejectedAt = nowIso();
  }
  delete post.reviewReasons;

  writeJson(PATHS.posts, { updatedAt: nowIso(), items: capPosts(posts.items, config) });
  console.log(`${status === 'published' ? 'Approved' : 'Rejected'}: ${post.title}`);
  console.log('\nTo deploy:');
  console.log('  git add src/data/radar && git commit -m "radar: editorial review" && git push');
}

switch (command) {
  case 'list':
  case undefined:
    list();
    break;
  case 'approve':
    setStatus(postId, 'published');
    break;
  case 'reject':
    setStatus(postId, 'rejected');
    break;
  default:
    console.error(`Unknown command "${command}". Use: list | approve <id> | reject <id>`);
    process.exit(2);
}
