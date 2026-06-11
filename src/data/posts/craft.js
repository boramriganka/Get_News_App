// Craft and personal essays

const craftPosts = [
  {
    slug: 'a-reading-system-that-actually-sticks',
    title: 'A Reading System That Actually Sticks',
    excerpt:
      'I have abandoned every read-it-later app I ever installed. The system that finally worked has three rules, a hard ceiling, and zero new software.',
    date: '2026-04-02',
    tags: ['Craft', 'Reading'],
    content: [
      { type: 'p', text: 'Every read-it-later app I have used became a guilt repository: hundreds of saved articles, none read, the unread count growing like interest on a debt. The problem was never the software. The problem was that saving feels like reading. The tap that files an article away delivers a small completion, just enough satisfaction to substitute for the thing it was supposed to schedule.' },
      { type: 'h2', text: 'The three rules' },
      { type: 'p', text: 'Rule one: the queue never holds more than ten items. To add an eleventh, something gets deleted. Not archived, deleted, because archives are where queues go to stop being queues. Rule two: the queue is processed at a fixed time, in the morning, with tea, before anything else opens. Reading that floats free in the day gets displaced by everything with a deadline, which is everything. Rule three: anything that survives two purges gets read immediately or deleted on the spot, because an article I have declined to read twice is an article I am never going to read, and the queue should stop lying to me about it.' },
      { type: 'h2', text: 'The ceiling is the whole mechanism' },
      { type: 'p', text: 'The cap is what changed the psychology. With infinite space, saving is free, so the decision about whether something is worth reading gets deferred forever, one tap at a time. With ten slots, saving has a price: is this worth one of ten places, possibly at the cost of something already there? That is exactly the judgment the infinite queue let me skip, moved from someday to now, where it takes three seconds and is usually no.' },
      { type: 'quote', text: 'A queue with a hundred items is not a queue. It is a graveyard with notifications.' },
      { type: 'h2', text: 'Build the rules into the tool' },
      { type: 'p', text: 'The news reader on this site implements the queue this way: small, capped, with the count displayed as a badge I cannot avoid seeing. I built the constraint into the interface because I know exactly how long my discipline lasts against a frictionless save button, roughly four days. Willpower is a terrible enforcement mechanism and a fine design input. Encode the rule where the temptation lives.' },
      { type: 'p', text: 'A year in, the system holds. Not because I became a more virtuous reader, but because the queue finally tells the truth: ten things I will actually read, processed daily, nothing rotting underneath. The articles I delete unread were never going to be read in the archive either. The only difference is that now nobody is pretending.' },
    ],
  },
  {
    slug: 'the-case-for-boring-state-management',
    title: 'The Case for Boring State Management',
    excerpt:
      'This site still runs Redux, and twice a year I decide not to migrate it. A defense of spending your novelty budget where users can feel it.',
    date: '2026-03-12',
    tags: ['Craft', 'Engineering'],
    content: [
      { type: 'p', text: 'Twice a year I open this codebase, look at the Redux store, and consider migrating to whatever the current consensus is. Twice a year I close the tab. The store works. Its bugs are known and old. The migration would consume a month of evenings and buy nothing a reader of this site could ever feel.' },
      { type: 'h2', text: 'Innovation tokens are real' },
      { type: 'p', text: 'Every project gets a small budget of novelty, a handful of places where you can afford the unknown unknowns of a new tool. Spend them where they compound. For this site, that is the writing and the reading experience: the typography, the queue, the bias labels. Those are visible. The plumbing is not. Boring technology in the plumbing is not a compromise; it is the strategy that keeps the budget available for the parts that face outward.' },
      { type: 'p', text: 'The asymmetry people miss: the cost of a new tool is not the learning curve, it is the operational surprise. Old Redux has no surprises left for me. I know how it fails, how it debugs, how it behaves at the edges. A newer, objectively better library starts that clock over, and the clock runs in production.' },
      { type: 'quote', text: 'Nobody has ever bookmarked a blog because of its state management library.' },
      { type: 'h2', text: 'Boring is not the same as frozen' },
      { type: 'p', text: 'The position has limits, and pretending otherwise turns pragmatism into superstition. New slices in this codebase use Redux Toolkit, because Toolkit removed real, recurring costs, the boilerplate, the typo-able string constants, without changing the mental model. That is the test for letting new technology in: does it delete a cost I pay weekly, or does it promise a future I might want someday? Toolkit passed. Each year\'s fashionable replacement keeps failing, not because it is bad, but because my store is too boring to benefit.' },
      { type: 'p', text: 'And when a token does get spent, spend it loudly, on something a user touches. The read queue, the contrast tooling, the type system of this redesign: that is where this project\'s novelty went. The corollary to boring plumbing is exciting fixtures. A project that is boring everywhere is not disciplined, it is dead.' },
      { type: 'p', text: 'So the store stays. Not forever, just until the day the boring choice starts costing me weekly. That day keeps not coming, and I have stopped being surprised.' },
    ],
  },
  {
    slug: 'guwahati-mornings',
    title: 'Guwahati Mornings',
    excerpt:
      'Notes from home: the Brahmaputra at six in the morning, ten-rupee tea, and why my best debugging happens three kilometers from the nearest screen.',
    date: '2026-02-14',
    tags: ['Craft', 'Personal'],
    content: [
      { type: 'p', text: 'There is a stretch of the Brahmaputra near Uzan Bazar where the river is so wide the far bank is a rumor. When I am home in Guwahati I walk there early, before the heat, and buy tea from a stall that has not changed its bench or its price in fifteen years. Ten rupees. The man does not ask what I want anymore.' },
      { type: 'p', text: 'I do not bring my phone. This is not discipline, and I distrust essays that pretend it is. The river simply makes the phone feel small. Whatever urgency the screen was holding dissolves against something that has been moving water for longer than the city has had a name.' },
      { type: 'h2', text: 'The debugging that happens off-screen' },
      { type: 'p', text: 'More than once, a bug that survived a week of focused effort has dissolved in forty minutes of watching the water. Not because I was thinking hard about it, but because I had finally stopped. The mind keeps working when you close the editor; it just works differently, sideways, making the associations that directed attention is too narrow to allow. The walk does not feel like work, which is precisely why it functions as the part of the work the desk cannot do.' },
      { type: 'quote', text: 'The best debugging tool I own does not fit in my pocket. It is three kilometers long and made of water.' },
      { type: 'h2', text: 'Distance as a feature' },
      { type: 'p', text: 'Most of what I write here starts on those walks, dictated into memory in fragments, serialized later at a desk. The screen is where ideas get written down. It is mostly not where they happen. I notice this and keep forgetting it, the way everyone does, because the industry quietly equates presence at the screen with progress on the problem, and the equation is wrong in both directions.' },
      { type: 'p', text: 'If your output feels thin, the fix is rarely more hours at the desk. It is usually a river. Yours might be a different river, or a kitchen, or a long bus route. The shape does not matter. What matters is that it is somewhere your problems can follow you, but your tools cannot.' },
    ],
  },
  {
    slug: 'what-i-read-to-stay-current-without-drowning',
    title: 'What I Read to Stay Current, Without Drowning',
    excerpt:
      'My actual information diet: a fixed set of sources, read at a fixed time, with each source\'s political lean labeled so I can watch my own bubble forming.',
    date: '2026-01-09',
    tags: ['Craft', 'Reading', 'News App'],
    content: [
      { type: 'p', text: 'Staying informed is a solved problem. Staying informed without a low hum of anxiety is not, and most advice solves the wrong half. Mine is a system with three components: a small fixed set of sources, a fixed reading time, and labels that keep the shape of my bubble visible.' },
      { type: 'h2', text: 'Fixed sources, fixed time' },
      { type: 'p', text: 'The source list is short and changes maybe twice a year, deliberately, never by drift. An open-ended feed is a slot machine; a fixed roster is a newspaper, finite by design. It gets read in the morning alongside the read queue, and then it is done, in the satisfying way a newspaper used to be done. News that arrives all day is not information, it is weather, and I stopped checking the weather hourly once I noticed it never changed what I did.' },
      { type: 'h2', text: 'Label the lean' },
      { type: 'p', text: 'The component people ask about: the news reader on this site tags every source with its rough political position, Left through Right, in a small label beside the source name. Not as a verdict, as a mirror. When a week of reading lights up one end of the spectrum, the labels make the skew visible while it is still a tendency rather than a worldview, and I can correct deliberately instead of pretending neutrality I do not have.' },
      { type: 'quote', text: 'You cannot escape your bubble. You can keep its walls labeled.' },
      { type: 'p', text: 'The labels live in a plain data file mapping source to position, approximate by necessity and annotated as such in the interface. Friends who try the feature split between essential and unsettling, which I have come to think is the mark of a feature doing something true.' },
      { type: 'h2', text: 'What fell away' },
      { type: 'p', text: 'What this system removed surprised me more than what it kept: the recap podcasts, the aggregator scrolls, the commentary on the commentary. None survived contact with the question the fixed roster forces, which is: did this source ever change what I understood, or did it only confirm that I was keeping up? Keeping up is a feeling, not a state. The diet that works optimizes for the other thing.' },
    ],
  },
  {
    slug: 'side-projects-are-a-career-lever-if-you-finish-them',
    title: 'Side Projects Are a Career Lever, If You Finish Them',
    excerpt:
      'The color tool taught me JSS internals, the news reader taught me API design, and both taught me the skill no job teaches: deciding what done means.',
    date: '2024-12-15',
    tags: ['Craft', 'Career'],
    content: [
      { type: 'p', text: 'I owe a real fraction of my engineering ability to projects nobody assigned: a color tool, a news reader, this site. Not because side projects are magic, but because they are the only place a working engineer gets full-stack ownership of every decision, and full exposure to every consequence. The catch is in the past tense of that sentence. The learning compounds only when projects ship, and most side projects do not.' },
      { type: 'h2', text: 'What the day job cannot teach' },
      { type: 'p', text: 'Employed engineering is specialized by design: someone else owns the product decisions, the infrastructure, the design language. The specialization is efficient and it is also a ceiling. On the color tool, I was the one who chose local-first over accounts, debugged the JSS keyframes disaster, decided what the mobile experience drops. Every one of those decisions taught me something my job title would have routed to someone else. A side project is a rehearsal for the seniority where the decisions stop being routed away.' },
      { type: 'h2', text: 'Finished is a skill, not an event' },
      { type: 'ul', items: ['Scope is the project: the color tool shipped because version one was a generator and a list, not the design-token pipeline I sketched in week one', 'Daily use is the only honest review: the news reader grew real features because I met its absences every morning', 'Public is a forcing function: a deployed URL with your name on it raises the floor of your craft in a way a private repo never does', 'Maintenance is the second course: the JSS bug, the migration to new patterns, the redesigns, taught more than the greenfield ever did'] },
      { type: 'quote', text: 'An unfinished side project teaches you the first twenty percent of a lesson, every time, forever.' },
      { type: 'h2', text: 'The honest career math' },
      { type: 'p', text: 'Did the projects matter professionally? Yes, but not as portfolio decoration; I doubt anyone hiring me clicked through more than briefly. They mattered because interviews are stories, and ownership generates stories that assigned work cannot: here is a trade-off I chose, here is how it failed, here is what I did about it. The repository is evidence. The judgment it built is the actual asset, and judgment transfers to every job that follows.' },
      { type: 'p', text: 'So the advice is narrower than build in public and gentler than grind: keep one small project you use yourself, finish it, then keep it alive. One is enough. Used is the multiplier. Finished is the lever.' },
    ],
  },
  {
    slug: 'what-130-million-users-does-to-your-engineering',
    title: 'What 130 Million Users Does to Your Engineering',
    excerpt:
      'At consumer scale, every estimate becomes a histogram, every edge case has a population, and the most valuable engineering instinct is fear with a paper trail.',
    date: '2024-08-17',
    tags: ['Craft', 'Engineering', 'Career'],
    content: [
      { type: 'p', text: 'Working on an e-commerce platform that serves over 130 million users rewired a set of instincts I did not know were scale-dependent. None of the lessons are about exotic technology. They are about what happens to ordinary engineering judgment when every number gets seven zeros attached.' },
      { type: 'h2', text: 'There are no edge cases, only smaller populations' },
      { type: 'p', text: 'At hobby scale, a one-in-a-million input is a theoretical curiosity. At this scale it is a recurring incident with its own dashboard. The browser version you dismissed has a city\'s worth of users. The race condition that needs a 50-millisecond window hits it thousands of times a day. The instinct this builds: stop asking whether an edge case can happen, start asking how many people it happens to, because the answer is never zero. Defensive code stops being pedantry and becomes population care.' },
      { type: 'h2', text: 'Performance is a distribution, not a number' },
      { type: 'p', text: 'Your machine\'s load time is an anecdote. At scale, performance is a histogram, and the interesting part is the tail: the p95 on a mid-range phone on spotty mobile data, which describes millions of sessions, is the number that moves business metrics. This is what made the unglamorous build work, the Webpack tuning, the code splitting, the caching discipline, feel consequential: a percent shaved off the bundle is a minor diff and a measurable change in how many people complete a purchase. Few things in engineering offer that direct a transmission from craft to outcome.' },
      { type: 'h2', text: 'Ship like you are wrong' },
      { type: 'ul', items: ['Everything behind a flag, rolled out in percentages, because the blast radius of full deployment is no longer survivable on optimism', 'Monitoring sliced by route, device, and geography, since at scale the average hides every story worth knowing', 'Rollback rehearsed as a first-class operation, not an emergency improvisation', 'Migration patterns, like running old and new systems in parallel, chosen because revenue pages cannot flinch while the ground moves'] },
      { type: 'quote', text: 'Scale does not make engineering harder so much as it makes consequences honest. Every shortcut acquires a body count in basis points.' },
      { type: 'h2', text: 'What transfers back down' },
      { type: 'p', text: 'The surprise is how much of this improves small projects, where none of it is strictly necessary. My side projects now get flags, fallbacks, and percentile thinking, not because a color tool needs them, but because the instincts stopped being optional equipment and became how I see. Scale is a teacher with an enormous classroom. The curriculum, it turns out, is portable.' },
    ],
  },
];

export default craftPosts;
