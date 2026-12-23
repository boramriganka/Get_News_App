// The public face of the product is simple: a handful of topics a curious
// person recognizes. Everything internal (pipelines, scoring, drafts) stays
// out of this list on purpose.

export const CATEGORIES = [
  {
    id: 'ai',
    label: 'AI Explained',
    short: 'AI',
    blurb: 'What happens between your prompt and the reply: tokens, attention, RAG, agents.',
  },
  {
    id: 'frontend',
    label: 'Frontend Explained',
    short: 'Frontend',
    blurb: 'Color systems, how Figma draws an infinite canvas, and what to learn next.',
  },
  {
    id: 'javascript',
    label: 'JavaScript Explained',
    short: 'JavaScript',
    blurb: 'The event loop, promises, and that word "this".',
  },
  {
    id: 'react',
    label: 'React Explained',
    short: 'React',
    blurb: 'Why your component rendered again, and what React does about it.',
  },
  {
    id: 'vue',
    label: 'Vue Explained',
    short: 'Vue',
    blurb: 'How it differs from React, and how to get from version 2 to 3.',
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
