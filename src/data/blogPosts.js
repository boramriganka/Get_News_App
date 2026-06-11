// Personal blog posts. Each post's `content` is an array of blocks so the
// post page can render editorial elements (headings, pull quotes) without a
// markdown dependency. `cover` is a CSS gradient used as a typographic cover.

export const AUTHOR = {
  name: 'Prasanna Baruah',
  tagline: 'Engineer, reader, and occasional writer.',
  bio: 'I build things for the web and write about software, reading habits, and whatever else is occupying my head that week. This site is my corner of the internet — essays and notes first, with a news reader tucked inside for my daily reading.',
};

const blogPosts = [
  {
    slug: 'why-i-turned-my-news-app-into-a-blog',
    title: 'Why I Turned My News App Into a Blog',
    excerpt:
      'This site used to be a news reader. It still is — but now the writing comes first. Here is the thinking behind the rebuild, and what I learned about owning your own platform.',
    date: '2026-06-08',
    tags: ['Meta', 'Engineering'],
    featured: true,
    cover: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #c41e3a 140%)',
    content: [
      { type: 'p', text: 'For a few years this domain hosted a news aggregator — a React app that pulled headlines from a few dozen sources and let me triage them into a read-later queue. It worked. But it was a tool, not a place. Nothing on it was mine.' },
      { type: 'h2', text: 'Tools versus places' },
      { type: 'p', text: 'A tool is something you use and leave. A place is somewhere you return to because someone lives there. The blogs I keep going back to — the ones I have followed for a decade — are places. They have a voice, an argument, a point of view that accumulates over time.' },
      { type: 'quote', text: 'Owning your words matters more than owning your stack. But owning both is better.' },
      { type: 'p', text: 'So I flipped the hierarchy. The writing is now the front door. The news reader did not go away — it moved into its own room, reachable from the navigation, with everything it had before: sources, categories, search, bookmarks, and the reading queue.' },
      { type: 'h2', text: 'What stayed, what changed' },
      { type: 'p', text: 'The design system survived almost intact: the serif display type, the warm paper background, the red accent, dark mode. What changed is the information architecture. The homepage introduces a person, not a feed. Posts are written, not fetched. And the news section is honest about what it is — an appliance I use daily, kept one click away.' },
      { type: 'p', text: 'If you are reading this, you found the new front door. Welcome in.' },
    ],
  },
  {
    slug: 'a-reading-system-that-actually-sticks',
    title: 'A Reading System That Actually Sticks',
    excerpt:
      'I have tried every read-it-later app and abandoned all of them. The system that finally worked has three rules and zero new software.',
    date: '2026-05-21',
    tags: ['Reading', 'Habits'],
    featured: false,
    cover: 'linear-gradient(135deg, #2d3436 0%, #636e72 60%, #fdcb6e 150%)',
    content: [
      { type: 'p', text: 'Every read-it-later app I have used became a guilt repository. Hundreds of saved articles, none read. The problem was never the software — it was that saving felt like reading, so saving replaced reading.' },
      { type: 'h2', text: 'The three rules' },
      { type: 'p', text: 'One: the queue may never hold more than ten items. To add an eleventh, something gets deleted, not archived — deleted. Two: the queue is processed at a fixed time, with coffee, before anything else opens. Three: anything that survives two purges gets read immediately or deleted on the spot.' },
      { type: 'quote', text: 'A queue with a hundred items is not a queue. It is a graveyard with notifications.' },
      { type: 'p', text: 'The cap is the whole trick. Scarcity forces a decision at save time — is this actually worth one of ten slots? — which is exactly the decision the infinite queue let me defer forever.' },
      { type: 'p', text: 'The news section of this site implements the queue exactly this way. Build your tools to enforce your rules, because your willpower will not.' },
    ],
  },
  {
    slug: 'notes-on-typography-for-engineers',
    title: 'Notes on Typography, for Engineers',
    excerpt:
      'You do not need to be a designer to make text readable. You need about five rules, applied stubbornly. These are the ones I use on every project.',
    date: '2026-04-12',
    tags: ['Design', 'Engineering'],
    featured: false,
    cover: 'linear-gradient(135deg, #0f0f0f 0%, #2c2c54 70%, #706fd3 150%)',
    content: [
      { type: 'p', text: 'Most engineering side projects are unreadable, and it is rarely the colour scheme. It is the text: lines too long, type too small, everything the same weight. The fixes are mechanical.' },
      { type: 'h2', text: 'The five rules' },
      { type: 'p', text: 'Keep body text between 60 and 75 characters per line — set a max-width in ch units and stop thinking about it. Body size at least 1.1rem with line-height around 1.7 for long-form. Use one display face and one text face, never more. Make headings 2.5 to 4 times the body size so hierarchy is visible from across the room. And let whitespace do the separating — borders are a last resort.' },
      { type: 'quote', text: 'Good typography is invisible. Bad typography is everywhere.' },
      { type: 'p', text: 'This site pairs a high-contrast serif for display with a quiet sans for body text. That single pairing decision does more for the feel of the site than every animation on it combined.' },
    ],
  },
  {
    slug: 'the-case-for-boring-state-management',
    title: 'The Case for Boring State Management',
    excerpt:
      'This app still uses Redux in 2026, and I keep choosing not to migrate. A defence of boring, load-bearing technology choices.',
    date: '2026-03-02',
    tags: ['Engineering', 'React'],
    featured: false,
    cover: 'linear-gradient(135deg, #1e272e 0%, #485460 60%, #05c46b 160%)',
    content: [
      { type: 'p', text: 'Twice a year I open this codebase, look at the Redux store, and consider migrating to whatever is current. Twice a year I close the tab. The store works, the bugs are known, and the migration would buy me nothing a user could feel.' },
      { type: 'h2', text: 'Innovation tokens are real' },
      { type: 'p', text: 'You get a small number of novelty budgets per project. Spend them where they compound — for this site, that is the writing and the reading experience, not the plumbing. Boring technology is not a compromise; it is a strategy for keeping your attention where the value is.' },
      { type: 'quote', text: 'Nobody has ever bookmarked a blog because of its state management library.' },
      { type: 'p', text: 'The corollary: when you do spend a token, spend it loudly. The reading queue, the bias labels on news sources, the typography — those are visible. That is where the new ideas go.' },
    ],
  },
  {
    slug: 'guwahati-mornings',
    title: 'Guwahati Mornings',
    excerpt:
      'Notes from home: the Brahmaputra at 6 a.m., tea that costs ten rupees, and why I do my best thinking a long way from a screen.',
    date: '2026-02-14',
    tags: ['Personal', 'Travel'],
    featured: false,
    cover: 'linear-gradient(135deg, #40407a 0%, #cd6133 80%, #ffb142 150%)',
    content: [
      { type: 'p', text: 'There is a stretch of the Brahmaputra near Uzan Bazar where the river is so wide that the far bank is a rumour. I walk there when I am home, early, before the heat, with tea from a stall that has not changed its price or its bench in fifteen years.' },
      { type: 'p', text: 'I do not bring my phone. This is not discipline; it is that the river makes the phone feel small. Problems that survived a week of focused debugging have dissolved in forty minutes of watching water move.' },
      { type: 'quote', text: 'The best debugging tool I own does not fit in my pocket. It is three kilometres long and made of water.' },
      { type: 'h2', text: 'Distance as a feature' },
      { type: 'p', text: 'Most of what I write here starts on those walks. The screen is where ideas get serialised, not where they happen. If your output feels thin, the fix is rarely more screen time — it is usually a river, or whatever your equivalent is.' },
    ],
  },
  {
    slug: 'what-i-read-to-stay-current',
    title: 'What I Read to Stay Current (Without Drowning)',
    excerpt:
      'My actual information diet: a handful of sources, read deliberately, with political bias labelled so I notice my own bubble forming.',
    date: '2026-01-09',
    tags: ['Reading', 'News'],
    featured: false,
    cover: 'linear-gradient(135deg, #130f40 0%, #30336b 60%, #f0932b 160%)',
    content: [
      { type: 'p', text: 'Staying informed is a solved problem; staying informed without anxiety is not. My answer is a small fixed set of sources, read at a fixed time, with the political lean of each source labelled right in the interface so the shape of my bubble stays visible.' },
      { type: 'h2', text: 'Label the lean' },
      { type: 'p', text: 'The news reader on this site tags each source from Left to Right. Not as a judgement — as a mirror. When a week of reading skews one direction, the labels make it obvious, and I correct course deliberately instead of pretending I am neutral.' },
      { type: 'quote', text: 'You cannot escape your bubble, but you can keep its walls labelled.' },
      { type: 'p', text: 'The whole setup lives in the News section of this site. It is the appliance half of this place: the blog is where I think out loud, the reader is where the raw material comes from.' },
    ],
  },
];

export const getPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug);

export const formatPostDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

export default blogPosts;
