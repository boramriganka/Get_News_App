// Design essays: theming, motion, layout, craft analysis

const designPosts2 = [
  {
    slug: 'dark-mode-is-a-second-design-not-a-filter',
    title: 'Dark Mode Is a Second Design, Not a Filter',
    excerpt:
      'Inverting your palette takes five minutes and looks like it. Shipping a dark theme that people choose on purpose means re-deciding elevation, saturation, and contrast.',
    date: '2025-05-15',
    tags: ['Design', 'Color'],
    content: [
      { type: 'p', text: 'The five-minute dark mode inverts the palette: white becomes black, black becomes white, ship it. It looks inverted, which is to say wrong, in a way users feel before they can articulate. A dark theme that people choose on purpose is a second design that happens to share a layout with the first, and it requires re-deciding at least four things.' },
      { type: 'h2', text: 'Pure black is a trap' },
      { type: 'p', text: 'Black backgrounds with light text produce halation, a glow that makes letterforms shimmer, especially for astigmatic readers, which is a lot of readers. Near-blacks work better: this site\'s dark surface is a warm near-black, not #000. The same softening applies to text: pure white on dark glares, so the ink lightens to an off-white. Dark mode is the art of lowering the stakes of an inherently high-contrast situation.' },
      { type: 'h2', text: 'Elevation has to change physics' },
      { type: 'p', text: 'In light mode, elevation is shadow: surfaces cast darkness on what is below them. On a dark background, shadows are nearly invisible, so elevation inverts into luminance: the higher a surface sits, the lighter its background gets. A modal is lighter than a card is lighter than the page. Carrying light-mode shadows into dark mode is the most common tell of a filter-job theme; the components float on nothing, attached to nothing.' },
      { type: 'h2', text: 'Color needs desaturating, and contrast needs re-checking' },
      { type: 'ul', items: ['Saturated accents that sit politely on white vibrate on dark backgrounds, so dark themes want their accent colors desaturated and often lightened a step, which is why this site\'s accent shifts between themes rather than surviving the flip', 'Every contrast ratio changes when the background does, so the WCAG pass you earned in light mode certifies nothing about dark mode, and grey secondary text is the usual casualty', 'Images and illustrations designed against white need at least a glance, and sometimes a subtle dimming layer, because a blazing white diagram in a dark page is a flashlight to the face'] },
      { type: 'h2', text: 'The mechanics are the easy part' },
      { type: 'p', text: 'Implementation-wise, this is all the token architecture working as intended: a semantic layer, surface, text, accent, border, re-pointed at a second set of primitives, with components consuming only semantics. The toggle on this site swaps one theme object. The hard part was never the plumbing. It was sitting with the dark palette long enough to notice the accent vibrating, the elevation missing, the secondary text failing, and treating each as a design decision rather than a bug in the filter.' },
      { type: 'quote', text: 'Light mode and dark mode share a layout and a vocabulary. They do not share physics.' },
      { type: 'p', text: 'A test worth running: use your own dark mode at night for a week, the context it allegedly exists for. The filter-job themes get switched back to light by Wednesday. The second designs survive the week. Users may never tell you which one you shipped, but retention of the toggle setting will.' },
    ],
  },
  {
    slug: 'microinteraction-rules-from-shipping-a-few-hundred',
    title: 'Microinteraction Rules, From Shipping a Few Hundred of Them',
    excerpt:
      'The copy pill, the generate wipe, the hover accent: small animations are a language. These are the grammar rules I follow so the language stays legible.',
    date: '2025-03-18',
    tags: ['Design', 'Interaction'],
    content: [
      { type: 'p', text: 'Between a color tool full of tactile feedback and product work where every state change needs acknowledgment, I have shipped a few hundred microinteractions. Most taught me nothing. The ones that did condensed into a small grammar, which I follow now without re-litigating.' },
      { type: 'h2', text: 'Every interaction answers a question' },
      { type: 'p', text: 'The legitimate purpose of a microinteraction is to answer a user\'s implicit question at the moment they ask it. Did my click register? The button depresses. Did the copy work? A pill appears saying copied. Did the regenerate happen, given that five colors changing simultaneously is oddly easy to miss? A light sweep wipes across the swatches. If you cannot name the question an animation answers, it is decoration, and decoration on an interactive element is noise that trains users to ignore motion, including the motion that matters.' },
      { type: 'h2', text: 'The timing grammar' },
      { type: 'ul', items: ['Feedback acknowledging input, presses, toggles, copies, lives between 100 and 200 milliseconds: below that it reads as nothing, above it the interface feels like it is thinking it over', 'Transitions that move things, drawers, sheets, reorders, live between 200 and 350 milliseconds with a strong ease-out, fast arrival, gentle settle', 'Anything over 400 milliseconds is a performance, and a performance is watched once, tolerated twice, and resented every time after', 'Easing is not optional: linear motion reads as mechanical in the bad way, and a cubic-bezier ease-out is the single cheapest upgrade in all of motion design'] },
      { type: 'h2', text: 'Frequency divides by ten' },
      { type: 'p', text: 'An animation\'s budget is inversely proportional to how often it plays. A first-visit hero can afford 800 staggered milliseconds. The generate action in my color tool plays hundreds of times a session, so its wipe is fast, subtle, and interruptible: pressing space mid-wipe restarts it without queuing. The unforgivable sin is the unskippable frequent animation; nothing erodes trust in an interface faster than waiting for the same flourish for the fortieth time.' },
      { type: 'h2', text: 'Respect the opt-outs, and the GPU' },
      { type: 'p', text: 'prefers-reduced-motion is not an edge case, it is a accessibility contract: every animation on this site and in my tools collapses to near-instant when it is set, via one global media query. And the performance floor is non-negotiable: animate transform and opacity, which composite on the GPU, never width, height, or top, which trigger layout. A janky microinteraction is worse than none, because it answers the user\'s question with a stutter, which is itself an answer.' },
      { type: 'quote', text: 'Motion is a language the interface speaks. Speak it in short, useful sentences, at conversational speed, and stop talking when asked.' },
      { type: 'p', text: 'The compliment a good microinteraction earns is silence. Nobody screenshots a 150-millisecond button press. They just trust the product slightly more, hundreds of times a day, without knowing why.' },
    ],
  },
  {
    slug: 'what-awwwards-winners-actually-have-in-common',
    title: 'What Awwwards Winners Actually Have in Common',
    excerpt:
      'Strip away the WebGL and the winners share something cheaper: one extravagant bet, total typographic discipline, and craft in the last five percent.',
    date: '2025-01-22',
    tags: ['Design', 'Craft'],
    content: [
      { type: 'p', text: 'I study Awwwards winners the way some people study chess games, and I borrowed from them shamelessly for both my color tool and this site: the label-over-headline hierarchy from units.gr, the marquee strip from Festival Les Francouvertes, telemetry-style metadata from the Lando Norris site, the interaction surgical-ness of Igloo Inc. After enough of this, patterns emerge that have nothing to do with budget or WebGL.' },
      { type: 'h2', text: 'One extravagant bet, not five' },
      { type: 'p', text: 'Every winner spends its complexity budget in exactly one place. Igloo Inc bets everything on its 3D world, and its typography stays almost austere. The typographic portfolios bet everything on type, and their motion is restrained. The sites that submit and lose are recognizable by the spread: a particle hero and a custom cursor and scroll-jacking and kinetic type, every trick at medium intensity, no single thing memorable. Restraint is not the absence of ambition. It is ambition concentrated.' },
      { type: 'h2', text: 'The typography is never almost right' },
      { type: 'ul', items: ['Display type is genuinely display-sized, clamp values reaching 6 or 7 viewport-widths, with tracking tightened at scale', 'Body text, where it exists, holds a strict measure and generous leading regardless of how wild the layout gets', 'Hierarchy runs on two or three sizes with real contrast between them, not six sizes a step apart', 'Metadata, dates, indices, labels, lives in a distinct technical voice, small caps or mono, so the apparatus never bleeds into the content'] },
      { type: 'p', text: 'I have yet to find a winner with sloppy typesetting. Plenty have no animation to speak of. That asymmetry is the most actionable fact in this entire post.' },
      { type: 'h2', text: 'The last five percent is the submission' },
      { type: 'p', text: 'What separates finalists from the merely competent is finish: the focus states are designed, not default; the 404 page is in voice; loading states are choreographed; selection color matches the palette; the easing curves are consistent across every element as if one hand drew them. Judges scrub these sites for minutes, and the last five percent is where craft is legible. It is also, conveniently, the part that requires no budget, only the refusal to call a thing done at ninety-five.' },
      { type: 'quote', text: 'The winners are not the sites with the most ideas. They are the sites where one idea survived contact with a thousand details.' },
      { type: 'p', text: 'You are probably not submitting to Awwwards. The transferable lesson survives anyway: pick your one bet, set the type like it is the whole product, and spend a disproportionate, almost embarrassing amount of time on the last five percent. That formula respects no budget tier.' },
    ],
  },
  {
    slug: 'the-bento-grid-used-responsibly',
    title: 'The Bento Grid, Used Responsibly',
    excerpt:
      'The bento layout went from Apple keynotes to every landing page in eighteen months. It solves one problem brilliantly and gets blamed for solving others badly.',
    date: '2024-10-12',
    tags: ['Design', 'Layout'],
    content: [
      { type: 'p', text: 'The bento grid, a mosaic of rounded cells in mixed sizes, escaped Apple\'s keynote slides and colonized every SaaS landing page in about eighteen months, which is usually the moment a pattern starts being applied to problems it does not solve. Having built one as the home page of my color tool, I have opinions about where it earns its place.' },
      { type: 'h2', text: 'What the pattern is actually for' },
      { type: 'p', text: 'A bento works when you have several genuinely heterogeneous things to show at once, unequal in importance, each self-contained. The mixed cell sizes are an importance map: the eye reads big-cell-first without being told. The grid lines are boundaries between things that do not flow into each other. That is the honest use case: a dashboard of unlike items, a product with four distinct capabilities, a portfolio of unrelated pieces.' },
      { type: 'p', text: 'What it is not for is narrative. If your content has an order, a story where point two needs point one, the bento actively fights you, because the whole grammar of the layout says browse anywhere, no sequence. The wave of bento landing pages for products with one linear pitch are using a buffet layout to serve a three-course meal.' },
      { type: 'h2', text: 'What made mine work, to the extent it did' },
      { type: 'ul', items: ['Live cells: every cell in my color tool\'s grid runs the real product, the generator cell reshuffles with real color math, the contrast cell computes real ratios, because a bento of static screenshots is a table of contents pretending to be a meal', 'A strict internal scale: cell padding, corner radii, and gap all from one spacing token, since the mosaic only reads as designed when its internal measurements agree', 'One cell allowed to dominate: a clear 2x2 anchor with smaller satellites, because a bento where everything is medium-sized is just a broken table', 'Ruthless mobile collapse: the mosaic linearizes to a single column ordered by importance, and any cell that does not survive linearization did not deserve a cell'] },
      { type: 'h2', text: 'The tells of a cargo-cult bento' },
      { type: 'p', text: 'You can spot the pattern misapplied from across the room: cells padded with a single icon and six words, content stretched to justify the box rather than boxes sized to fit the content; rounded corners doing all the aesthetic work; a grid of eight cells where two have anything to say. The layout is blamed for being a trend, but the failure is older than the trend, it is decoration mistaken for information architecture.' },
      { type: 'quote', text: 'A bento grid is an importance map for unlike things. If your things are alike, or ordered, you wanted a different layout.' },
      { type: 'p', text: 'Patterns do not go bad. They get over-applied, then dismissed, then quietly return to the niche they always served. The bento will settle into its honest role, heterogeneous, browseable, hierarchical content, and the landing pages will move on to the next borrowed grammar. Use it where it is honest and it will outlive its backlash.' },
    ],
  },
];

export default designPosts2;
