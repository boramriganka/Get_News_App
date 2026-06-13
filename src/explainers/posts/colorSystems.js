const colorSystems = {
  slug: 'color-systems-for-developers',
  title: 'Color Systems for Developers',
  promise: 'A color system is not a collection of hex values. It is a set of relationships. Here is how to build one that scales.',
  category: 'frontend',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'ColorSystemsDemo',
  sections: [
    {
      type: 'what',
      content: 'A color system is a structured set of color decisions that covers all the states, themes, and components in an interface. The simplest form: a scale from light to dark for each key color, plus semantic tokens (variables like --color-text-primary) that map values to purpose. A good system means never picking a hex value by eye. You pick from the scale. You apply semantic tokens. The result is consistent, accessible, and themeable.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Think of a color system like a type system in programming. Instead of writing magic numbers (font-size: 17px) everywhere, you define a scale (--font-size-md: 1.0625rem) and use that. Same with colors: instead of writing background: #f3efe7 everywhere, you write background: var(--color-surface). The hex value lives in one place. When you add dark mode, you change one variable, not 200 occurrences. The system is the contract; the values can change without breaking the contract.',
        dev: 'A color system has three layers: (1) primitive tokens: raw values organized in scales (neutral-50 through neutral-900, accent-50 through accent-900). These have no semantic meaning, just consistent steps in a scale. (2) Semantic tokens: purpose-named variables (color-background, color-text-primary, color-border) that map to primitive tokens. (3) Component tokens: component-specific variables (button-background-hover) that map to semantic tokens. The separation enables theming: swap the semantic-to-primitive mapping, and the whole system themes.',
        interview: 'Design token systems (popularized by Salesforce Lightning Design System and adopted in Figma Tokens, Style Dictionary, and similar tools) formalize this three-tier approach. Tokens are platform-agnostic names for design decisions. The token pipeline: design tool (Figma) -> token format (JSON) -> CSS custom properties (for web) -> native values (for mobile). CSS custom properties are the primary implementation mechanism for the web layer. They cascade, inherit, and can be overridden at component scope, enabling contextual theming.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Without a color system, two things happen. First, every design decision gets made in isolation: this button is this blue, this link is that blue, this border is this gray. Over time, the design drifts. Buttons are all slightly different. Grays are inconsistent. The UI looks amateurish. Second, dark mode, accessibility improvements, or a rebrand require touching every component individually. With a system, you touch one variable and everything updates. Systems scale; ad-hoc colors do not.',
        dev: 'From an engineering perspective, a color system is a performance investment. The upfront cost: defining the scale, creating the tokens, enforcing their use. The return: every new component is correctly colored because it uses the tokens. Every accessibility audit passes because the token-to-token contrast ratios are precalculated. Every dark mode theme works because the semantic tokens swap values. The most common shortcut teams take (just use hex values and worry about system later) creates a refactoring debt that grows with every component.',
        interview: 'Color systems intersect with accessibility in a critical way. WCAG 2.1 requires 4.5:1 contrast ratio for normal text and 3:1 for large text and UI components. A well-designed color scale precomputes these ratios at scale-creation time. For example, neutral-900 on neutral-50 will always meet AAA. Neutral-700 on neutral-100 should meet AA. The scale is designed so that combinations with sufficient contrast are obvious, preventing accessibility regressions when developers pick colors from the system.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'Build a scale for each key color with 8-10 steps from very light (50) to very dark (900). The 500 step is typically your "pure" version of the color. For any color in your UI, use a step from the scale. Map those steps to semantic names: --color-background maps to your lightest neutral, --color-text-primary maps to your darkest neutral, --color-accent maps to the scale step you have tested for sufficient contrast on your backgrounds. In CSS, declare these as custom properties on :root. In dark mode, re-declare them inside a data-theme="dark" attribute or prefers-color-scheme media query.',
        dev: 'Implementation pattern: declare primitives first (--neutral-50: #f9f9f8; ... --neutral-900: #1a1814;), then semantic tokens (--color-background: var(--neutral-50); --color-text: var(--neutral-900); --color-border: var(--neutral-200);). Components reference only semantic tokens. The dark mode override re-maps semantic tokens: [data-theme="dark"] { --color-background: var(--neutral-900); --color-text: var(--neutral-50); }. The primitive scale stays unchanged; only the semantic mapping changes. This is why CSS custom properties (not Sass variables) are required for dynamic theming: they can be overridden at any selector scope at runtime.',
        interview: 'Perceptually uniform color scales (OKLCH, CIELAB) are increasingly preferred over HSL-based scales for design token systems. HSL-based scales have uneven perceptual lightness steps: a jump from hsl(0,0%,50%) to hsl(0,0%,60%) looks different from a jump from hsl(0,0%,80%) to hsl(0,0%,90%), even though both are 10% steps. OKLCH (Oklab lightness, chroma, hue) is perceptually uniform: equal numerical steps produce equal perceived changes. Radix Colors, Tailwind\'s color palette, and Material Design 3 all use perceptually uniform approaches.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'The scale above shows ten steps from light to dark. Try the contrast checker: pick a text color from the dark end of the scale and a background from the light end. Watch the contrast ratio. The 900 step on the 50 step typically gives 14:1 or better (AAA, exceeds requirements). The 700 step on 100 gives around 7:1 (still AAA). The 500 on 200 might fail AA (4.5:1). This is why your darkest text should come from the 700-900 range, not from 500.',
        dev: 'The practical workflow: define your primitive scale in a constants file or design token JSON. Reference ONLY semantic tokens in components. Add an ESLint rule or Stylelint rule that flags direct primitive token use in component files (only the semantic token mapping file should reference primitives). This enforcement makes the system self-reinforcing: new developers cannot accidentally break the system because the linter will catch direct hex values or primitive token misuse in components.',
        interview: 'Color systems become particularly important in multi-brand or white-label products. The semantic token layer provides the abstraction: components reference --color-brand-primary, --color-text-on-brand. The brand-specific value files map these to the brand\'s actual colors. Switching the loaded value file changes the brand. This architecture is used by Shopify\'s Polaris, GitHub\'s Primer, and similar design systems that need to support multiple product surfaces or brands from a single component library.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The most common confusion: opacity is not a contrast solution. Setting text to the primary color at 50% opacity does not give you 50% of the contrast. It gives you unpredictable contrast that depends on the background. Always use solid colors from your scale for text, not opacity variants. Opacity is appropriate for overlays, hover states, and decorative elements where accessibility is not a concern, not for content that users need to read.',
        dev: 'The Sass variable vs CSS custom property distinction is still misunderstood. Sass variables ($primary: #e2674a) are compiled at build time: they produce static CSS values. They cannot be changed at runtime, cannot be overridden per-element, and cannot be read by JavaScript. CSS custom properties (--color-primary: #e2674a) are live values in the browser\'s style engine. They cascade, inherit, can be overridden at any selector scope, and can be read and written by JavaScript. For a dynamic color system (dark mode, themes, user preferences), CSS custom properties are required.',
        interview: 'The P3 color space question comes up in senior design system interviews. Display P3 is a wider color gamut supported by modern Apple displays and Chrome/Safari. CSS Color Level 4 enables P3 colors: color(display-p3 0.89 0.28 0.14). P3 can produce more vivid oranges, reds, and greens than sRGB. For a complete color system, provide both sRGB fallbacks and P3 enhancements: use @supports (color: color(display-p3 0 0 0)) to detect support. This is an enhancement, not a requirement, but it is the direction CSS color is moving.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'A color system is a scale plus semantic tokens. The scale gives you consistent options. The semantic tokens give your options meaning. Components reference semantic tokens; never raw hex values. Dark mode is a semantic token remapping, not a component rewrite. Contrast is a system property, not a component property: if your scale is built correctly, compliant color combinations are obvious. Start with 8-10 steps per key color, map them to --color-background, --color-text, --color-border, --color-accent, and you have a working system.',
        dev: 'The build order: primitive scale first (define the options), semantic tokens second (define the meaning), component usage third (use the tokens). The rule: components only reference semantic tokens. The semantic layer only references primitive tokens. Never skip the semantic layer with direct primitive references in components, even when it feels like an unnecessary indirection. That indirection is the entire system.',
        interview: 'Design token systems are the intersection of design and engineering. They formalize design decisions as named constants, enabling design-engineering collaboration (designers define the token values in Figma; engineers consume them in CSS), theming, and accessibility enforcement. The interview signal: you understand that hex values in components are technical debt, semantic tokens are the correct abstraction, and the three-tier model (primitive, semantic, component) enables scalable design systems. You have implemented or contributed to a design token system in practice.',
      },
    },
    {
      type: 'deeperDive',
      content: 'Style Dictionary by Amazon is the most widely used design token transformation tool: takes token JSON and outputs CSS custom properties, iOS Swift values, Android XML, or any other format. Radix Colors provides a complete, accessibility-first color scale system with precomputed contrast ratios. The OKLCH color picker by Evil Martians is the best tool for building perceptually uniform color scales. Tailwind CSS v3 uses a custom scale that balances perceptual uniformity with practical usefulness.',
      links: [
        { label: 'Style Dictionary docs', url: 'https://amzn.github.io/style-dictionary/' },
        { label: 'Radix Colors', url: 'https://www.radix-ui.com/colors' },
      ],
    },
  ],
};

export default colorSystems;
