// The public face of the product is simple: a handful of topics a curious
// person recognizes. Everything internal (pipelines, scoring, drafts) stays
// out of this list on purpose.

export const CATEGORIES = [
  {
    id: 'ai',
    label: 'AI Explained',
    short: 'AI',
    blurb: 'What happens between your prompt and the reply: tokens, attention, retrieval, agents.',
  },
  {
    id: 'building-with-ai',
    label: 'Building with AI',
    short: 'Building with AI',
    blurb: 'What it takes to run a model for real: speed, cost, safety, knowing whether it works, and how other teams did it.',
    ordered: true,
  },
  {
    id: 'frontend',
    label: 'Frontend Explained',
    short: 'Frontend',
    blurb: 'How a page gets on screen, what makes it feel slow, and how to build a color system.',
  },
  {
    id: 'apps',
    label: 'How Apps Are Built',
    short: 'How Apps Are Built',
    blurb: 'Shared documents, drawing tools, feeds, photo walls and checkouts, and the one hard problem inside each.',
    ordered: true,
  },
  {
    id: 'javascript',
    label: 'JavaScript Explained',
    short: 'JavaScript',
    blurb: 'The event loop, promises, closures, and that word "this".',
  },
  {
    id: 'react',
    label: 'React Explained',
    short: 'React',
    blurb: 'Why your component ran again, and how React decides what to change.',
  },
  {
    id: 'node',
    label: 'Node.js Explained',
    short: 'Node.js',
    blurb: 'What happens on the server: queues you cannot see, data in pieces, and why some requests are slow.',
    ordered: true,
  },
  {
    id: 'vue',
    label: 'Vue Explained',
    short: 'Vue',
    blurb: 'How Vue notices a change, how it differs from React, and moving from version 2 to 3.',
  },
  {
    id: 'tools',
    label: 'Tools and Workflows',
    short: 'Tools',
    blurb: 'Working with Cursor and Claude, and reviewing code without missing things.',
  },
  {
    id: 'case-studies',
    label: 'Case Studies',
    short: 'Case Studies',
    blurb: 'A color tool I built, why side projects fall flat, and a few longer arguments.',
  },
];

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || null;
