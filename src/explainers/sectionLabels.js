// Headings for each section type, used by the page and the prerender script.
const PIECE = {
  what: 'What is this',
  analogy: 'Think of it like',
  why: 'Why it matters',
  howItWorks: 'How it works',
  example: 'Real example',
  confusion: 'Common confusion',
  takeaway: 'Key takeaway',
  deeperDive: 'Go deeper',
};

// Papers and engineering write-ups by other people get their own shape.
const PAPER = {
  what: 'The problem',
  howItWorks: 'What they did',
  pipeline: 'Step by step',
  numbers: 'What they reported',
  confusion: 'Read it with care',
  takeaway: 'Worth borrowing',
  deeperDive: 'The original',
};

export const labelsFor = (explainer) => (explainer.kind === 'paper' ? PAPER : PIECE);
