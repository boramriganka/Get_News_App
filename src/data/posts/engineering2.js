// Engineering essays: components, data, testing, patterns

const engineeringPosts2 = [
  {
    slug: 'building-a-component-library-people-actually-adopt',
    title: 'Building a Component Library People Actually Adopt',
    excerpt:
      'I built a reusable TypeScript component library for customer-facing products. The hard problems were API design and trust, not React.',
    date: '2025-02-12',
    tags: ['Engineering', 'TypeScript', 'React'],
    content: [
      { type: 'p', text: 'Every company above a certain size builds an internal component library, and most of them fail the only test that matters: do product teams reach for it voluntarily, or do they copy-paste and fork. Having built one in TypeScript and React for customer-facing products, I can report that the React was the easy part. The library is really an exercise in API design, versioning, and trust.' },
      { type: 'h2', text: 'Design the props like a public API, because they are one' },
      { type: 'p', text: 'Internal consumers are still consumers. Every prop is a contract you will maintain for years, so the bias must run toward fewer props with stronger conventions. The pattern that served best: small composable pieces over configurable monoliths. A Table that accepts forty props to control every cell will grow forty more; a Table built from Table.Header, Table.Row, and Table.Cell lets product teams compose what we never predicted, without a single new prop on our side.' },
      { type: 'p', text: 'TypeScript earns its keep here twice. Once at authoring time, obviously. And once at evolution time: when a prop must change, the compiler finds every consumer in every product. Deprecations ship as type-level warnings one minor version before removal. A library without types asks consumers to trust the changelog. Ours asks them to run tsc.' },
      { type: 'h2', text: 'The accessibility dividend' },
      { type: 'p', text: 'The strongest argument for a shared library is that hard things get solved once. Keyboard navigation in a menu, focus trapping in a modal, aria attributes on a combobox: these are genuinely difficult, routinely botched, and identical across every product. Centralizing them means the fortieth feature team gets screen-reader-correct dialogs by default. We treated accessibility bugs in the library as the highest-severity class, because each one was silently replicated into every consuming product.' },
      { type: 'h2', text: 'What adoption actually required' },
      { type: 'ul', items: ['Migration codemods alongside every breaking release, because a changelog asks teams to do your work and a codemod does it for them', 'A visual regression suite, screenshot-diffed per component, so consumers trust upgrades enough to take them promptly', 'Office hours and a fast issue channel, since the first unanswered question is where a fork begins', 'Escape hatches: className passthrough and unstyled variants, because the library that cannot be escaped gets abandoned rather than extended'] },
      { type: 'quote', text: 'A component library is a product whose users are engineers, and it dies the same way products die: not from bad code, from broken trust.' },
      { type: 'p', text: 'The metric I watched was not coverage of the design system. It was fork count, how many local copies of Button existed across the codebase. It went down slowly and then quickly, the way trust does.' },
    ],
  },
  {
    slug: 'graphql-on-the-frontend-after-the-honeymoon',
    title: 'GraphQL on the Frontend, After the Honeymoon',
    excerpt:
      'Years of building product UIs on GraphQL: what fragments are really for, where the cache earns its complexity, and the discipline the schema demands.',
    date: '2024-11-19',
    tags: ['Engineering', 'GraphQL'],
    content: [
      { type: 'p', text: 'GraphQL\'s pitch to frontend developers is precise data fetching: ask for the fields you need, get exactly those, no over-fetching, no waterfall of REST calls. That pitch is true and it is the least interesting thing about working with GraphQL in a real product over several years. The interesting parts are fragments, the cache, and what the schema does to team boundaries.' },
      { type: 'h2', text: 'Fragments are component contracts' },
      { type: 'p', text: 'The pattern that changed how I structure UI code is fragment colocation. Each component declares a fragment naming exactly the fields it renders: a UserBadge declares it needs avatarUrl and displayName, and nothing else. Parent queries compose their children\'s fragments. Delete the component and its data requirements leave with it; no orphaned fields rotting in a query three files away. The query stops being a thing you write and becomes a thing the component tree derives. After working this way, hand-maintained REST response shaping feels like manual memory management.' },
      { type: 'h2', text: 'The cache is a database you now administer' },
      { type: 'p', text: 'A normalized client cache, Apollo or Relay style, indexes every entity by type and id, so a product updated in one view updates in every view that renders it. When it works it feels like magic. When it does not, you are debugging cache normalization at 6pm: a mutation returns an object without its id, the cache cannot match it, and a list silently fails to refresh.' },
      { type: 'ul', items: ['Every query and mutation returns id and __typename on every entity, enforced by lint rule, not convention', 'Mutations return the full modified entity, not an acknowledgment, so the cache heals itself', 'List additions and removals get explicit cache updates or refetches, because normalization tracks entities, not membership', 'Anything truly ephemeral skips the cache entirely with a no-cache policy rather than fighting it'] },
      { type: 'h2', text: 'The schema is a treaty' },
      { type: 'p', text: 'The under-discussed effect: GraphQL moves the frontend-backend negotiation from meetings into a typed artifact. Field deprecations are visible in tooling. Breaking changes are detectable in CI by diffing schemas. Codegen turns every query into TypeScript types, so a backend field rename fails our build instead of our users. None of that is free: it requires the backend to treat the schema as a public API with discipline. Where that discipline holds, frontend work is dramatically calmer. Where it slips, GraphQL is just REST with extra steps and a bigger client.' },
      { type: 'quote', text: 'The query language was never the point. The treaty is the point.' },
      { type: 'p', text: 'Would I choose it again? For a large product with many teams and many views of the same entities: yes, without hesitation. For a small app with a handful of screens, the cache administration alone outweighs the fetching elegance. GraphQL is organizational infrastructure that happens to ship as a frontend library.' },
    ],
  },
  {
    slug: 'a-frontend-testing-strategy-that-survives-refactors',
    title: 'A Frontend Testing Strategy That Survives Refactors',
    excerpt:
      'Tests should fail when behavior breaks and stay green when implementation changes. Most frontend suites do the opposite. Here is the contract that fixed ours.',
    date: '2024-09-08',
    tags: ['Engineering', 'Testing'],
    content: [
      { type: 'p', text: 'There is a specific misery in frontend testing: the suite that fails every time you refactor and passes every time you ship a real bug. Tests asserting on internal state, mocked child components, snapshot files nobody reads before pressing update. The suite is green, the product is broken, and everyone quietly knows the tests are theater.' },
      { type: 'h2', text: 'One sentence of policy' },
      { type: 'p', text: 'The fix is a contract about what tests are allowed to know: test components the way a user experiences them, through what they render and how they respond to interaction, never through their internals. In React Testing Library terms, query by role and accessible name, interact through userEvent, assert on visible outcomes. If a test imports a component\'s internal helper or asserts on a state variable, it is testing the implementation, and it will punish the next refactor regardless of whether behavior survived.' },
      { type: 'p', text: 'A pleasant side effect: querying by role makes inaccessible markup hard to test. The button you cannot getByRole is a button a screen reader cannot find either. The test suite quietly becomes an accessibility audit.' },
      { type: 'h2', text: 'Mock at the network, not the module' },
      { type: 'p', text: 'Module-level mocks, jest.mock on a child component or a data hook, are how suites rot: the mock encodes assumptions about internals, the internals drift, and the test passes against a fiction. We mock at the network boundary instead, intercepting requests with a service worker layer and returning realistic fixtures. The entire data pipeline, fetching, caching, transformation, error handling, runs for real in every component test. When the API contract changes, fixtures change in one place, and every test that depended on the old shape fails honestly.' },
      { type: 'h2', text: 'The shape of the suite' },
      { type: 'ul', items: ['Plain unit tests for pure logic, formatters, reducers, validation, where they are cheap and precise', 'Component tests as the bulk: real rendering, network-level mocks, user-event interactions', 'A thin end-to-end layer covering only the flows whose failure is an incident, sign-in, checkout, publish, because e2e minutes are expensive and flaky minutes are worse', 'Snapshot tests almost nowhere, because a thousand-line snapshot is a diff nobody reviews, which makes it a test of nothing'] },
      { type: 'quote', text: 'A test suite is good when its failures are news. Anything that fails for non-news reasons is training the team to ignore it.' },
      { type: 'p', text: 'The measurable result, a year in: refactors stopped producing test churn, and the suite caught the kind of regression it used to wave through, a submit button disabled by a stale loading flag. That is the entire job. Fail on broken behavior, shrug at changed implementation.' },
    ],
  },
  {
    slug: 'react-redux-patterns-that-aged-well',
    title: 'React and Redux Patterns That Aged Well',
    excerpt:
      'This site still runs Redux, parts written years apart. Looking back at which patterns survived every fashion cycle and which I quietly regret.',
    date: '2024-07-21',
    tags: ['Engineering', 'React', 'Redux'],
    content: [
      { type: 'p', text: 'The news reader on this site contains Redux code written years apart: hand-rolled reducers with string action types in the old corners, Redux Toolkit slices in the new ones. Maintaining both vintages side by side is an unusually honest experiment in what ages well. Some verdicts.' },
      { type: 'h2', text: 'Aged well: events over setters' },
      { type: 'p', text: 'Actions that describe what happened, articleQueued, sourceSelected, rather than what to set, setQueue, setSource, survived every refactor on top of them. Event-shaped actions decouple the cause from the effects, so when a second reducer needed to react to queueing, it subscribed to the existing event instead of forcing every call site to dispatch twice. Setter-shaped actions calcified instantly; each one is a remote procedure call to a specific store shape, and the shape cannot change without touching every caller.' },
      { type: 'h2', text: 'Aged well: selectors as the only door' },
      { type: 'p', text: 'Components that read store state exclusively through named selector functions were trivially refactorable: when the bookmarks slice changed shape, two selectors changed and zero components did. Components that reached into state.bookmarks.items directly each became a tiny migration. Selectors looked like ceremony when I wrote them. They turned out to be the load-bearing abstraction, more important than how the reducers were written.' },
      { type: 'h2', text: 'Aged badly' },
      { type: 'ul', items: ['Putting server data in Redux by hand: every fetch needed loading, error, and staleness bookkeeping that a query library now does better, and most of my old thunk code is exactly that bookkeeping', 'Connecting everything: components wired to the store for one value that a prop would have carried, each connection a small tax on reuse and testing', 'String constants without a registry, which produced the classic silent bug where a typoed action type dispatches into the void with no error', 'Storing derived data, filtered lists and counts, instead of deriving in selectors, which guaranteed the two copies eventually disagreed'] },
      { type: 'h2', text: 'The Toolkit verdict' },
      { type: 'p', text: 'Redux Toolkit fixed the paper cuts: createSlice killed the constants problem, Immer killed the spread pyramids, the defaults killed the boilerplate discourse. The new slices are a third the length of the old reducers and have produced fewer bugs per feature. But Toolkit did not change the verdicts above. Event-shaped actions and selector discipline mattered under both vintages; setters and hand-rolled server caching hurt under both. The library improved. The architecture lessons were library-independent.' },
      { type: 'quote', text: 'State management advice ages by one rule: whatever reduced coupling survived, whatever encoded a shape into many files did not.' },
      { type: 'p', text: 'I keep the old reducers around partly out of pragmatism and partly as a museum. Every pattern in them was a best practice once. The ones that still read well are the ones that minimized how much the rest of the codebase knew.' },
    ],
  },
  {
    slug: 'migrating-class-components-to-hooks-five-years-of-lessons',
    title: 'Migrating Class Components to Hooks: Lessons From Doing It Twice',
    excerpt:
      'I have run the classes-to-hooks migration on two codebases. The mechanical translation is easy. Lifecycle thinking is the thing that actually has to be unlearned.',
    date: '2024-05-30',
    tags: ['Engineering', 'React'],
    content: [
      { type: 'p', text: 'I have now run the class-components-to-hooks migration twice: once on a product codebase with hundreds of components, once on my own color tool where React 17 era class components still sit next to modern function components. The translation table, componentDidMount becomes an effect, this.state becomes useState, is the trivial ten percent. The other ninety percent is unlearning lifecycle thinking, and no codemod does that.' },
      { type: 'h2', text: 'The mental model shift that matters' },
      { type: 'p', text: 'Class lifecycles answer when: do this on mount, that on update. Effects answer what depends on what: synchronize this external thing with these values. A componentDidUpdate full of prop-comparison branches does not translate into one effect; it decomposes into several, each with the narrow dependency array its concern implies. The migrations that went badly were the ones that transplanted the when-thinking, producing a single giant effect with a dozen dependencies that fires too often and is understood by no one.' },
      { type: 'h2', text: 'What the dependency lint is really telling you' },
      { type: 'p', text: 'Every team hits the phase of fighting exhaustive-deps, sprinkling eslint-disable comments because the effect re-runs too much when the lint is obeyed. The lint is almost never wrong. An effect that re-runs annoyingly when its dependencies are honest is exposing a real design problem: an unstable function identity that wants useCallback or wants to move inside the effect, or a derived value being synchronized when it should simply be computed during render. We treated every disable comment as a code smell with a named owner, and most of them dissolved into better designs.' },
      { type: 'h2', text: 'Practical migration order' },
      { type: 'ul', items: ['Leaves first: small presentational classes are safe practice and build the team\'s reflexes', 'Anything with componentDidUpdate next, because those carry the most lifecycle-thinking debt and benefit most from decomposition into effects', 'Anything using legacy context or higher-order-component stacks, where hooks collapse real complexity, useContext alone deleted entire wrapper layers', 'Last, the gnarly stateful orchestrators, by which point the patterns are second nature, and some of these are better rewritten than translated'] },
      { type: 'p', text: 'And the permission nobody gives: components that work and are not changing do not need migrating. My color tool still has class components from its first year. They render palettes correctly every day. Their existence costs nothing except the mild discomfort of inconsistency, which is the cheapest debt in software.' },
      { type: 'quote', text: 'Hooks did not just change the syntax of components. They changed the question from when should this run to what does this depend on, and the second question has better answers.' },
      { type: 'p', text: 'The second migration took a fraction of the first, not because the codebase was smaller but because I had stopped translating and started decomposing. That skill, not the syntax, is what the migration actually teaches.' },
    ],
  },
];

export default engineeringPosts2;
