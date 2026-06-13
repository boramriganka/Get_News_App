const colorPaletteCaseStudy = {
  slug: 'custom-color-palette-case-study',
  title: 'Building a Custom Color Palette: A Case Study',
  promise: 'How to go from a single hex value to a complete, accessible, themeable color system in an afternoon.',
  category: 'case-studies',
  readingTime: 5,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'ColorPaletteExplorer',
  sections: [
    {
      type: 'what',
      content: 'This case study walks through the process of building the color system used on this site: from a single brand color to a complete light and dark theme with a 10-step neutral scale, an accent scale, and semantic design tokens. It covers the decisions, the tools, and the trade-offs.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Building a color palette is like developing a film photograph. You start with one exposure (your brand color), then you develop the negative (generate the scale), then you print the positive (apply semantic tokens). Each step is constrained by the previous one. The brand color determines the scale. The scale determines what combinations are available. The combinations determine what is accessible and what is not. You make decisions at each stage, but the constraints guide you toward a system that is internally consistent.',
        dev: 'The palette generation process has two phases: generative (create a scale with enough steps to cover all use cases) and prescriptive (assign semantic meaning to specific scale steps). The generative phase is primarily a color science problem: you want perceptually uniform steps with enough coverage from near-white to near-black. The prescriptive phase is a UX problem: which step is safe for body text, which for borders, which for interactive elements? The two phases are separable, which is why a color scale like Tailwind\'s can be used by many projects with different semantic decisions.',
        interview: 'Color palette design involves perceptual color science, accessibility standards (WCAG 2.1), and system design. The engineering consideration: design token architectures require the palette as primitives, which semantic tokens map to. The pipeline: brand color -> perceptually uniform scale (OKLCH or CIELAB) -> contrast validation against WCAG requirements -> semantic token mapping -> platform-specific output (CSS custom properties, Swift values). This pipeline is increasingly automated via tools like Style Dictionary and Radix Colors, but the design decisions (which scale step maps to which semantic token) remain human choices.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Because "just pick colors that look nice" does not scale. You build five components, they look decent together. You build thirty, and suddenly the grays do not match, the hover states are inconsistent, and dark mode requires touching every component. A palette built as a system solves these problems once. Every future component gets the right colors automatically because the developers use the system, not their own judgment.',
        dev: 'The economics of a color system justify the upfront investment quickly. Assume 30 components, each requiring 4-6 color decisions each. Without a system: 120-180 individual color picks, each potentially inconsistent. With a system: the first 20 hours building the system, then 0 additional color decisions for any future component (you use the tokens). The payoff point is around the 10th component. Beyond that, every component is faster and more consistent because of the system.',
        interview: 'Color systems are part of the broader design system conversation: the set of shared decisions (colors, typography, spacing, components) that create consistency across a product. From an engineering perspective, design systems reduce decision fatigue, enable parallel development (teams can build independently and produce consistent results), and reduce review time (reviewers can focus on behavior, not appearance). The cost: upfront investment and maintenance as the system evolves. The break-even depends on team size and product surface area.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'Step 1: start with your brand color. For this site, it is a warm terracotta red (the dots and accents throughout). Step 2: generate a 10-step scale from near-white to near-black in the same hue family. Use a tool like Radix Colors or OKLCH.com to generate steps with even perceptual spacing. Step 3: do the same for your neutral color (the background and text grays). Step 4: check every combination of text color against background color with a contrast checker. Document which combinations pass which WCAG levels. Step 5: assign semantic names: the lightest neutral becomes your background, the darkest becomes your text, a mid-range neutral becomes your border, and so on.',
        dev: 'The specific decisions for this site: (1) Neutral scale: warm gray (hue 35 in OKLCH) rather than pure gray, because pure gray against the warm ivory background looks cold. (2) Accent scale: the terracotta hue from the brand color, but with the chroma pushed up at the mid-range (steps 400-600) to make accents visually distinct from the neutral scale. (3) Dark mode semantic mapping: --color-body goes from neutral-50 to neutral-950 (black); --color-text goes from neutral-900 to neutral-100 (near-white); --color-accent goes from accent-700 (sufficient contrast on light bg) to accent-400 (sufficient contrast on dark bg). (4) The same semantic token names cover both themes; only the values change.',
        interview: 'Automatic dark mode generation (invert the scale values) rarely works well because light and dark themes have different perceptual requirements. Dark backgrounds are perceived as "adding glow" to adjacent colors, making saturated accents look harsh. Dark mode typically requires desaturating and lightening the accent color relative to its light-mode value. Additionally, shadows (which define elevation in light mode) become less visible on dark backgrounds; elevation in dark mode is typically indicated by lightening the surface color rather than adding shadows. These are perceptual considerations that a pure value-inversion approach misses.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'The palette explorer above shows four complete palettes with different moods: warm editorial (this site\'s palette), cool slate, dark studio, and sage green. Each palette has five colors: background, surface, text, accent, and button. These are the minimum semantic tokens needed for a simple UI. Notice how each palette feels cohesive even though the individual colors are very different. The cohesion comes from the system: the relationships between steps, not the colors themselves.',
        dev: 'A practical decision this site made: using the same neutral scale for both the background and text colors, rather than separate warm-gray and pure-gray scales. This means the background (#f3efe7 in light mode) and the text (#16140f) are both on the same warm-gray scale, just at opposite ends. This produces natural harmonic color relationships (the colors "belong together") that are more pleasing than mixing different hue families. The trade-off: less flexibility for components that need true neutral grays.',
        interview: 'Production implementation: the color tokens for this site live in src/components/Themes.js as JavaScript objects (required because styled-components ThemeProvider is used). For a larger system, these would be generated from a JSON token file using Style Dictionary, which produces CSS custom properties, Sass variables, and potentially Android/iOS values from a single source. The JSON format is tool-agnostic: it can be edited by designers in Figma via plugins, versioned in git, and consumed by any build system.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The most common confusion: dark mode is not just inverting colors. You cannot take your light palette, invert the hex values, and expect a good dark theme. The reason: human perception of color is not symmetric around middle gray. Dark backgrounds change how colors look. What reads as subtle in light mode looks garish in dark mode. What reads as high-contrast in light mode may be invisible in dark mode. Dark mode requires its own semantic token values, not automatically generated from the light values.',
        dev: 'The "just set opacity" shortcut: developers often create secondary text colors by taking the primary text color at 50% opacity rather than picking a specific scale step. This is tempting because it works visually. The problem: opacity depends on the background. On your standard background, 50% opacity produces the same result as a specific gray. On a colored section or an image, it produces something different. If contrast checking a specific value and opacity calculations are different, and opacity values break in dark mode if not re-declared. Always use solid scale values for semantic text tokens.',
        interview: 'When presenting a color system decision in an interview, the question is: how do you validate the system? The answer: (1) contrast validation against WCAG standards for every semantic text/background combination, (2) visual review across component states (default, hover, active, disabled, error), (3) review in both light and dark themes with all semantic token combinations, (4) color blindness simulation (red-green deuteranopia affects 8% of male users; ensure distinguishable states do not rely on red/green difference alone). Tools: Stark, Colour Contrast Analyser, the Chrome DevTools accessibility panel.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'A good color palette starts with a brand color, generates consistent scales for each key hue, maps those scales to semantic tokens, and validates every text-on-background combination for accessibility. The result is a system where developers never pick hex values by eye: they use the tokens. Dark mode is a semantic mapping change. A rebrand is a primitive value change. Consistency is built in, not enforced by review. This is what separates a list of nice colors from a color system.',
        dev: 'Build order: (1) define primitive scales (one for neutral, one for accent minimum), (2) map to semantic tokens in a dedicated file (the Themes.js equivalent), (3) declare as CSS custom properties on the :root (or use your framework\'s theming mechanism), (4) lint to prevent direct use of raw hex values in component files. The semantic token file is the only place in the codebase that references specific hex values. Everything else references semantic names.',
        interview: 'The color system signals design-engineering collaboration fluency. Candidates who understand token architecture, WCAG contrast requirements, and the engineering implications of dark mode implementation demonstrate that they think about design decisions in terms of system consequences, not just visual output. The ability to explain why semantic tokens are necessary (not just describe what they are) shows genuine understanding rather than surface familiarity.',
      },
    },
    {
      type: 'deeperDive',
      content: 'The "Building a Color Palette" guide by Refactoring UI covers the design principles behind scale construction. OKLCH.com provides an interactive OKLCH color space explorer for building perceptually uniform scales. The Figma plugin "Tokens Studio" (formerly Figma Tokens) is the standard tool for managing design tokens in Figma and syncing them to code via Style Dictionary. For WCAG compliance automation, the Colorable library programmatically checks all combinations in a palette.',
      links: [
        { label: 'OKLCH color picker', url: 'https://oklch.com' },
        { label: 'WebAIM contrast checker', url: 'https://webaim.org/resources/contrastchecker/' },
      ],
    },
  ],
};

export default colorPaletteCaseStudy;
