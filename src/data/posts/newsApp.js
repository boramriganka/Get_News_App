// Case studies: this site's news reader and its conversion into the blog

const newsAppPosts = [
  {
    slug: 'building-a-news-reader-i-actually-use',
    title: 'Building a News Reader I Actually Use',
    excerpt:
      'Curated sources, political bias labels, a capped read-later queue, and skeleton loading. The news section of this site started as a standalone app. This is its engineering story.',
    date: '2026-05-14',
    tags: ['Case Study', 'News App', 'React'],
    content: [
      { type: 'p', text: 'The News section of this site began life as a standalone project: a React and Redux app that pulled headlines from NewsAPI and let me read them without the ad-ridden chrome of the original publishers. Like most side projects it was an excuse to practice the stack. Unlike most, I still use it every morning, which forced it to grow features a toy never needs.' },
      { type: 'h2', text: 'The shape of the thing' },
      { type: 'p', text: 'The reader has a top stories feed, category pages for technology, business, and entertainment, full-text search, bookmarks, and a read-later queue. State lives in Redux: the older slices are hand-written reducers with thunks, and the newer ones, like the queue, use Redux Toolkit. The two styles coexist in one store, which is less a design choice than an honest fossil record of when each feature was built.' },
      { type: 'p', text: 'API calls go through a serverless proxy at /api/news rather than hitting NewsAPI directly from the browser. That keeps the API key off the client, and it gave me one place to normalize responses when the upstream shape wobbled.' },
      { type: 'h2', text: 'Bias labels, the feature I argue about most' },
      { type: 'p', text: 'Every source in the feed carries a small label: Left, Centre-Left, Centre, Centre-Right, or Right. The mapping lives in a plain data file, sourceBias.js, keyed by source id. The labels are approximations and the UI says so in an info popover, plainly: they are not editorial judgments, they are context.' },
      { type: 'p', text: 'I built it because I noticed my own feed skewing and I wanted the skew to be visible. When a week of reading lights up one side of the spectrum, the labels make it obvious, and I correct course on purpose instead of pretending I am neutral. Friends who saw the feature split instantly into two camps: this is essential, and this is dangerous. Both camps kept using it.' },
      { type: 'h2', text: 'The queue with a ceiling' },
      { type: 'p', text: 'The read-later queue is deliberately hostile to hoarding. Saving feels like reading, which is exactly why read-it-later apps decay into guilt repositories. So the queue is small and the interface keeps the count in your face, as a badge in the navigation. Adding an item when the queue is full means deciding what to drop. The constraint is the feature.' },
      { type: 'h2', text: 'Loading states are part of the design' },
      { type: 'ul', items: ['Skeleton cards mirror the exact layout of real article cards, hero, featured, and compact variants, so the page does not jump when content lands', 'Images load through an ImageWithFallback component, because news APIs return broken image URLs constantly and a grey box is better than a broken glyph', 'Reading time is estimated from description and content length, a rough number that still beats no number'] },
      { type: 'quote', text: 'A side project you use every day stops being practice and starts being a product, whether you meant it to or not.' },
      { type: 'p', text: 'The reader now lives inside this blog as its own section, which is a separate story about information architecture. But the lesson from the build stands on its own: pick a side project you will use daily, because daily use is the only code review that never lets anything slide.' },
    ],
  },
  {
    slug: 'turning-a-news-app-into-a-personal-blog',
    title: 'Turning a News App Into a Personal Blog',
    excerpt:
      'The homepage used to be a feed of other people\'s headlines. Now it is my writing, and the reader lives one level down. Flipping that hierarchy took routing surgery, not a rewrite.',
    date: '2026-06-10',
    tags: ['Case Study', 'News App', 'Meta'],
    content: [
      { type: 'p', text: 'For years this domain served a news aggregator. It worked, but it was a tool, not a place. Nothing on it was mine: every headline, every image, every word belonged to someone else, fetched fresh and forgotten. The blogs I have followed for a decade are the opposite. They accumulate a voice. I wanted that, without throwing away a reader I still use every morning.' },
      { type: 'h2', text: 'Flip the hierarchy, keep the appliance' },
      { type: 'p', text: 'The conversion was an information architecture change before it was a code change. The homepage now introduces a person and a body of writing. The news reader did not get deleted, and it did not get buried: it moved into its own section at /news, with everything it had before, sources, categories, search, bookmarks, the queue, behind a section sub-navigation of its own. The global header carries the blog: Writing, About, News.' },
      { type: 'h2', text: 'Routing surgery' },
      { type: 'p', text: 'The mechanical work was nesting every news route under a /news prefix using a layout route: a NewsLayout component renders the section navigation and an Outlet, and the old top-level routes became its children. Article pages moved from /article/:id to /news/article/:id, search from /search to /news/search, and so on.' },
      { type: 'p', text: 'The part people skip: every legacy path still works. Old bookmarks and shared links hit redirect routes that forward them into the new structure, preserving params and query strings. A route that 404s after a restructure is a promise broken retroactively. The redirects cost maybe forty lines and they mean no link I ever shared has died.' },
      { type: 'h2', text: 'Content as data, not markdown' },
      { type: 'p', text: 'Posts are structured data: an array of typed blocks, paragraphs, headings, quotes, lists, rather than markdown strings. That choice came from the reader side of the app, where article rendering was already component-driven. Typed blocks mean the post page can render a pull quote as a designed object, build a table of contents from the heading blocks, and estimate reading time from the text blocks, all without a parser dependency.' },
      { type: 'ul', items: ['The blog and the reader share one design system: the same theme tokens, the same typography stack, the same dark mode', 'The Redux store is untouched, because the blog pages do not need it and the news section already had it', 'The footer and branding flipped from a generic masthead to my own name, which felt strange for exactly one day'] },
      { type: 'quote', text: 'A tool is something you use and leave. A place is somewhere a voice accumulates. The trick was making one contain the other.' },
      { type: 'p', text: 'If you have a side project with traffic and history, you do not have to choose between preserving it and outgrowing it. Nest it. The appliance keeps running in its room, and the front door finally says your name.' },
    ],
  },
  {
    slug: 'what-award-sites-taught-me-about-a-reading-page',
    title: 'What Award Sites Taught Me About a Reading Page',
    excerpt:
      'I studied Awwwards winners with editorial DNA before redesigning this blog. Most of what makes them feel expensive costs nothing: measure, hierarchy, and restraint.',
    date: '2026-06-02',
    tags: ['Case Study', 'Design', 'Typography'],
    content: [
      { type: 'p', text: 'Before redesigning this site I spent time pulling apart Awwwards winners that share its content shape: personal sites and portfolios built around writing. Units.gr, the Lando Norris site by OFF+BRAND, the typographic portfolios that circulate every year. The surprise was how little of their quality comes from technology. Most of it is typesetting discipline that any site can afford.' },
      { type: 'h2', text: 'The label and the headline' },
      { type: 'p', text: 'The single most reusable pattern: a small all-caps label in a monospace or technical face, sitting above an enormous display headline. Units.gr does it with a warm orange label over near-black. The label does the categorizing, which frees the headline to be purely expressive, set at clamp sizes that reach 6 or 7 viewport-widths. Two text elements, total. The hierarchy is so strong it reads from across a room, and it costs zero kilobytes.' },
      { type: 'h2', text: 'Measure is the whole game' },
      { type: 'p', text: 'Every winner with long-form text sets it between roughly 60 and 75 characters per line. Not because a rule says so, but because reading rhythm collapses outside that range: short lines exhaust the eye with returns, long lines lose it mid-track. On this site the post body is capped in ch units and the reading face switched to a serif cut for text sizes, not display. The display serif that makes a headline gorgeous makes a paragraph exhausting. Two optical sizes of one family, or two families, but never one face doing both jobs.' },
      { type: 'h2', text: 'Metadata as telemetry' },
      { type: 'p', text: 'The Lando Norris site styles its statistics like F1 telemetry: small, monospaced, precise. Applied to a blog, that grammar fits metadata perfectly: dates, read times, tags, all set in a small mono face with wide tracking. It separates the apparatus of the page from the writing itself, the way a well-set book keeps folios and running heads visually distinct from the text block.' },
      { type: 'h2', text: 'What I deliberately did not take' },
      { type: 'ul', items: ['WebGL scenes and shader backgrounds, because they tax exactly the budget a reading page needs: time to first word', 'Custom cursors, which demo well and annoy daily, especially on a page whose core gesture is selecting text', 'Scroll hijacking of any kind, because a reader\'s scroll position is theirs, not mine'] },
      { type: 'p', text: 'I shipped a custom cursor here briefly. It followed the pointer with a trailing ring, scaled on hover, respected reduced-motion, and was technically clean. It was also wrong, in the way only a borrowed pattern can be wrong: it belonged to portfolio sites where the cursor is part of a performance, not to a page that asks you to read two thousand words. Removing it taught me more than building it did.' },
      { type: 'quote', text: 'Award sites are not a style to copy. They are a budget allocation to study: every one of them spends extravagantly on exactly one thing.' },
      { type: 'p', text: 'For a reading site, that one thing has to be the text: its face, its measure, its hierarchy, its rhythm. Everything else, the marquees, the reveals, the grain, is seasoning. Get the typesetting right and the page feels expensive before a single animation fires.' },
    ],
  },
];

export default newsAppPosts;
