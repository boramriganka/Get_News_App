const colorSystems = {
  slug: 'color-systems-for-developers',
  title: "Building a Color System",
  promise: "How to stop picking colours one by one, so that a new button or a dark mode is no longer a guess.",
  category: 'frontend',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'ColorSystemsDemo',
  sections: [
    {
      type: 'what',
      content: "Most projects start with one blue. A year later there are fourteen, and nobody knows which one to use. A colour system is a small set of shades, each with a job, so that you never have to pick a colour by eye again.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "There are two steps. First make a row of shades for each colour, from very light to very dark. Then give them jobs: this one is the background, this one is text, this one is the button. Whoever builds a page asks for the job and not for the shade.",
        dev: "Components only ever use the job name. Dark mode then changes the list of jobs, and no component:\n\n```\n:root              { --text: var(--grey-900); --page: var(--grey-50); }\n[data-theme=dark]  { --text: var(--grey-50);  --page: var(--grey-900); }\n```",
        interview: "Build the shades in a colour space such as OKLCH, where equal steps look equal. In HSL, yellow and blue with the same lightness value look nothing alike. Then the contrast between two steps of a scale is predictable, and you can promise \"these two always work together\".",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Use the contrast checker above. Grey text on white looks elegant and may fail. Small text needs a ratio of at least 4.5 to 1, or some people can’t read it.",
        dev: "Let the linter enforce it. A rule that forbids hex values in component files does more than a page of guidelines, because nobody has to remember it.",
        interview: "If you’re asked how to bring this to an existing product, count the colours in use first. Map them to the nearest step, replace them file by file, and turn on the lint rule at the end.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Making text half transparent isn’t a way to get a softer colour. How readable it is then depends on whatever lies behind it. Choose a solid shade.",
        dev: "Dark mode isn’t the light theme turned around. Pure white on pure black glares, and strong colours have to be toned down a little.",
        interview: "More tokens don’t make a better system. If people can’t guess which of three names is right, they’ll choose at random, and you’re back at fourteen blues.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Give colours a job, and ask for the job.",
        dev: "Shades, then roles, then components. Nobody skips a level.",
        interview: "Even steps, clear roles, automatic checks.",
      },
    },
  ],
};

export default colorSystems;
