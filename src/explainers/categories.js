// The public face of the product is simple: a handful of topics a curious
// person recognizes. Everything internal (pipelines, scoring, drafts) stays
// out of this list on purpose.

export const CATEGORIES = [
  {
    id: 'ai',
    label: 'AI Explained',
    short: 'AI',
    blurb: 'How ChatGPT, tokens, attention, RAG, and agents actually work.',
  },
  {
    id: 'frontend',
    label: 'Frontend Explained',
    short: 'Frontend',
    blurb: 'The browser, rendering, and how a web page really comes to life.',
  },
  {
    id: 'javascript',
    label: 'JavaScript Explained',
    short: 'JavaScript',
    blurb: 'The event loop, promises, and the parts that trip everyone up.',
  },
  {
    id: 'react',
    label: 'React Explained',
    short: 'React',
    blurb: 'Rendering, state, and the mental model behind the hooks.',
  },
  {
    id: 'vue',
    label: 'Vue Explained',
    short: 'Vue',
    blurb: 'Reactivity, the Composition API, and how Vue thinks.',
  },
  {
    id: 'tools',
    label: 'Tools and Workflows',
    short: 'Tools',
    blurb: 'Cursor, Claude, and the workflows that make engineers faster.',
  },
  {
    id: 'case-studies',
    label: 'Case Studies',
    short: 'Case Studies',
    blurb: 'Real builds, real decisions, and what they quietly teach.',
  },
];

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || null;
