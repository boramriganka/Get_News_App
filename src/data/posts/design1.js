// Design essays: typography, color, accessibility

const designPosts1 = [
  {
    slug: 'typography-for-engineers-five-rules',
    title: 'Typography for Engineers: Five Rules, Applied Stubbornly',
    excerpt:
      'You do not need taste to make text readable. You need a handful of mechanical rules and the discipline to never break them. These are mine.',
    date: '2026-05-26',
    tags: ['Design', 'Typography'],
    content: [
      { type: 'p', text: 'Most engineering side projects are unreadable, and it is rarely the color scheme. It is the text: lines too long, type too small, everything one weight, hierarchy invisible. The good news is that readable typography is not a talent. It is five mechanical rules, and the rules can be applied by anyone willing to be stubborn about them.' },
      { type: 'h2', text: 'Rule one: cap the measure' },
      { type: 'p', text: 'Body text should run 60 to 75 characters per line. Shorter and the eye exhausts itself on line returns; longer and it loses the track on the way back. You do not need to count: set max-width in ch units, somewhere around 65ch, on every block of prose, and the rule enforces itself at every viewport. This single line of CSS does more for readability than any font choice you will ever make.' },
      { type: 'h2', text: 'Rule two: body text is bigger than you think' },
      { type: 'p', text: 'Sixteen pixels is a floor, not a target. Long-form reading wants 18 to 20 pixels, 1.1 to 1.25rem, with line-height around 1.7. Tight line-height is the most common self-inflicted wound I see in developer projects, because code editors train us on 1.4 and prose suffocates there. Headings go the other way: large heading sizes want line-height down near 1.05, or the lines of a wrapped headline drift apart like strangers.' },
      { type: 'h2', text: 'Rule three: two faces, two jobs' },
      { type: 'p', text: 'One display face for headings, one text face for body, and nothing else. The pairing can be safe, a contrast serif over a quiet sans, or this site\'s arrangement, a display serif for headlines and a serif with a text optical size for reading. What kills a page is four fonts doing one job, or one font asked to do both: display faces are drawn for impact at large sizes and their letterforms clog at paragraph size, while text faces look anemic blown up to 6rem.' },
      { type: 'h2', text: 'Rules four and five: visible hierarchy, whitespace as the separator' },
      { type: 'ul', items: ['Headings should be 2.5 to 4 times the body size, so structure is legible from across the room; timid 1.3x headings make every page read as one grey slab', 'Separate sections with space, not lines; borders are punctuation for when space is exhausted, and a page striped with hairline dividers is a page that did not trust its margins', 'Spacing should be asymmetric: more space above a heading than below it, so each heading visibly belongs to the text that follows'] },
      { type: 'quote', text: 'Good typography is invisible. Bad typography is the reason nobody finishes your README.' },
      { type: 'p', text: 'None of this requires a design degree. It requires treating these five rules the way you treat a linter: not as suggestions to feel about, but as checks that pass or fail. The taste can come later. The measure cap ships today.' },
    ],
  },
  {
    slug: 'wcag-contrast-in-practice-not-just-the-checker',
    title: 'WCAG Contrast in Practice, Not Just in the Checker',
    excerpt:
      'I built a contrast checker into my color tool, then learned that passing ratios is the start of the job. Where the 4.5 comes from and where teams actually fail.',
    date: '2026-01-08',
    tags: ['Design', 'Accessibility'],
    content: [
      { type: 'p', text: 'Building the contrast checker in my color tool forced me to actually read the WCAG contrast math instead of cargo-culting the thresholds. The short version: contrast ratio compares the relative luminance of two colors on a scale from 1 to 21, where luminance weights the channels by how the eye perceives them, green heaviest, blue lightest. AA compliance asks 4.5 to 1 for normal text and 3 to 1 for large text. AAA asks 7 and 4.5.' },
      { type: 'h2', text: 'Why the threshold moves with size' },
      { type: 'p', text: 'The size carve-out is not bureaucratic mercy. Thin strokes at small sizes are genuinely harder to resolve than thick strokes at large sizes, so an 24-pixel bold heading legitimately needs less contrast than 14-pixel body text. The practical consequence runs the other direction too: light font weights at small sizes can be hard to read even when the checker passes, because the ratio measures color, not stroke width. The checker is a floor. Squinting at your own UI on a cheap monitor in daylight is the test.' },
      { type: 'h2', text: 'Where real interfaces actually fail' },
      { type: 'ul', items: ['Placeholder text, almost universally set in a grey that fails against the input background', 'Disabled-looking secondary text that is not actually disabled, the opacity: 0.5 habit, which silently halves contrast on whatever passes below it', 'Text over images and gradients, where the ratio is undefined because the background is, solved with scrims, not hope', 'Focus indicators and form borders, which are non-text contrast and need 3 to 1 against adjacent colors, the criterion everyone forgets exists', 'Dark mode, where the palette inverted in five minutes and nobody re-checked a single pair'] },
      { type: 'p', text: 'That last one deserves its own sentence: every theme is a separate compliance surface. My tool computes ratios live per swatch, in a monospace caption next to the color, because the only checks that happen are the ones that sit inside the workflow. A checker on a separate site, behind a context switch, is a checker that runs twice and then never again.' },
      { type: 'h2', text: 'Beyond the pass badge' },
      { type: 'p', text: 'Two honest limitations. First, WCAG 2 contrast math has known perceptual blind spots, certain pairs pass numerically and read poorly, which is why the draft APCA model exists; treat borderline AA passes with suspicion rather than triumph. Second, maximum contrast everywhere is not the goal: pure black on pure white produces a glare that some readers find harder, which is why this site runs near-black ink on warm paper. Accessible design is contrast sufficiency plus judgment, not ratio maximalism.' },
      { type: 'quote', text: 'The ratio is a floor you must clear, not a target you optimize. Above the floor, design judgment resumes.' },
      { type: 'p', text: 'If you ship UI, wire luminance and ratio into wherever you already look at colors, your Storybook, your palette tool, your tokens pipeline. The math is one function call. The compliance failures are never in the math. They are in the checks that never ran.' },
    ],
  },
  {
    slug: 'color-theory-for-developers-hsl-is-the-api',
    title: 'Color Theory for Developers: HSL Is the API',
    excerpt:
      'Hex codes are storage, not thought. Working in hue, saturation, and lightness is what let my palette generator produce colors that look designed rather than random.',
    date: '2025-10-16',
    tags: ['Design', 'Color'],
    content: [
      { type: 'p', text: 'Developers mostly meet color as hex strings, six opaque characters that resist every intuition. The unlock, the one that made my palette generator possible, is that hex is a storage format, not a thinking format. The thinking format is hue, saturation, lightness: a color is a position on a wheel, an intensity, and a brightness, three knobs your hands can actually hold.' },
      { type: 'h2', text: 'Random colors versus designed colors' },
      { type: 'p', text: 'Generate five colors with random RGB and you get a paint spill: some neon, some mud, no relationship. The fix is to randomize in HSL with constraints. Let hue roam the full wheel, but hold saturation and lightness inside bands that read as intentional, roughly 30 to 80 percent saturation, 35 to 70 lightness, and suddenly the output looks chosen. Harmony, it turns out, is mostly agreement in saturation and lightness while hue provides the variety. That one insight is the entire difference between my generator\'s output and noise.' },
      { type: 'h2', text: 'The classic schemes are wheel geometry' },
      { type: 'ul', items: ['Complementary: two hues 180 degrees apart, maximum tension, best as a base plus an accent rather than equal partners', 'Analogous: neighbors within about 30 degrees, low tension, calm, needs lightness variation to avoid mush', 'Triadic: three hues 120 degrees apart, lively and hard to balance, usually one dominant and two supporting', 'Monochromatic: one hue, varied saturation and lightness, impossible to make ugly, easy to make boring'] },
      { type: 'p', text: 'Every one of these is a one-liner once color is HSL: rotate hue by a constant, keep the other knobs. The schemes are not laws; they are defaults with a high hit rate, which is exactly what a generator needs.' },
      { type: 'h2', text: 'Where HSL lies to you' },
      { type: 'p', text: 'HSL\'s lightness is mathematical, not perceptual. Yellow at 50 percent lightness blazes; blue at 50 percent broods. Two colors with equal L can have wildly different apparent brightness and wildly different contrast ratios against white. This is why shade ramps interpolated in HSL or RGB go muddy in the middle, and why color libraries offer LAB and OKLCH spaces, built to make equal steps look equal. My rule of thumb: generate and reason in HSL, because it is intuitive; interpolate and compare in a perceptual space, because it is honest.' },
      { type: 'quote', text: 'Hex is how colors are stored. HSL is how they are thought. Perceptual spaces are how they are compared. Most color bugs are a confusion about which layer you are in.' },
      { type: 'p', text: 'You do not need the full colorimetry rabbit hole to ship good color. You need the three knobs, the wheel geometry, and one healthy suspicion about lightness. That toolkit fits in an afternoon and pays out on every project that has a UI, which is all of them.' },
    ],
  },
  {
    slug: 'design-tokens-before-a-design-system',
    title: 'Design Tokens Before a Design System',
    excerpt:
      'You probably do not need a design system. You almost certainly need tokens: a small named vocabulary for color, space, and type that ends the hardcoding.',
    date: '2025-07-29',
    tags: ['Design', 'Engineering'],
    content: [
      { type: 'p', text: 'Design systems are an organization. Tokens are a vocabulary. Teams reach for the organization when the vocabulary is what is missing, then drown in governance before a single screen improves. The sequence that works runs the other way: name your values first, and let the system grow out of the names only if it must.' },
      { type: 'h2', text: 'What a token actually is' },
      { type: 'p', text: 'A token is a named design decision: accent is #a8331f, space-4 is 1rem, font-read is the reading serif stack. The name is the point. Hardcoded values are decisions nobody can find, scattered across a hundred files, each one a tiny fork of intent. A token collects all those forks into one place with one name, which makes the decision visible, changeable, and arguable. The day you swap an accent color by editing one line, the abstraction has paid for itself in full.' },
      { type: 'h2', text: 'Two layers, and stop there' },
      { type: 'p', text: 'The structure that holds up: a primitive layer naming raw values, red-600, grey-100, and a semantic layer naming roles that reference primitives, accent, surface, border, text-secondary. Components consume only the semantic layer. This is what makes theming a data change instead of a rewrite: this site\'s dark mode is the semantic layer re-pointed at different primitives, ink and paper trading places, while every component stays untouched. Teams that skip the semantic layer end up with components hardcoding red-600 and a theme that requires a migration. Teams that add a third and fourth layer end up debating taxonomy in meetings while the product hardcodes hex in protest.' },
      { type: 'h2', text: 'The discipline that makes it real' },
      { type: 'ul', items: ['A small fixed spacing scale, four or five steps, because spacing chosen from a scale produces rhythm and spacing chosen by eye produces 14 slightly different margins', 'A lint rule or review convention against raw hex and raw pixel values in component code, since a vocabulary that is optional is decorative', 'Tokens live where code lives, CSS custom properties or a theme object, not in a wiki, because documentation that is not executable drifts within a month'] },
      { type: 'quote', text: 'A design system is a product with governance. Tokens are just agreeing on names. Start with the names.' },
      { type: 'p', text: 'This site has no design system. It has a theme object with a dozen semantic tokens, a type stack of four named faces, and a habit of refusing raw values in components. That is enough vocabulary for one person to keep a multi-section product visually coherent, and crucially, enough for the redesign I just shipped to be mostly a token edit. When the names are right, even the rewrites get cheaper.' },
    ],
  },
];

export default designPosts1;
