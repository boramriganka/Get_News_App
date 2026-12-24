const longLists = {
  slug: 'long-lists',
  title: "How an Endless List Stays Fast",
  promise: "Three thousand messages, and the page holds about ten of them. The rest is an empty box of the right height.",
  category: 'apps',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'WindowLab',
  sections: [
    {
      type: 'what',
      content: "A page gets slower with every element on it. A chat or a feed can have thousands of rows, but you see perhaps eight. So the app draws those, plus a few spare, and swaps them as you scroll. This is called virtualization, or windowing.",
    },
    {
      type: 'analogy',
      content: {
        simple: "From a train window you see a few houses at a time. Imagine a film crew that builds only the houses you are about to pass and takes down the ones behind you. From your seat, it is a whole country.",
        dev: "It is paging, as an operating system does it: a large address space, a small amount of real memory, and a rule for what is loaded now. Here the address is the scroll position.",
        interview: "You trade memory and layout work for bookkeeping. The browser stops owning the list, and scrolling, focus and search inside it become partly your problem.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "A long chat that stutters as you scroll is often doing nothing wrong except holding every message you ever scrolled past.",
        dev: "Each element takes part in style, layout and memory, visible or not. The cost shows up in places that seem unrelated, such as a slow keystroke in a box beside the list.",
        interview: "It shows whether you know what the browser does for free. Anyone can say \"virtualize it\". The good answer lists what breaks.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "One tall empty box gives the scroll bar its proper size. As you scroll, the app works out which rows should be visible and places just those at the right height inside the box.",
        dev: "With equal row heights it is a few lines:\n\n```\nfirst = floor(scrollTop / rowHeight) - spare\nlast  = ceil((scrollTop + height) / rowHeight) + spare\n```\n\nThe spare rows cover the moment between scrolling and drawing. Too few and you see gaps on a fast flick, too many and you are back where you started.",
        interview: "Unequal heights are the real work. Guess a height, measure each row once it is drawn, store the result by id, and correct the total. If a row above the view turns out taller than guessed, move the scroll position by the difference in the same frame, or the text jumps.\n\nThere is also a lighter option. CSS `content-visibility: auto` keeps every row in the page but lets the browser skip the layout and painting of those out of view. Search and links keep working. Try it first.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "Scroll the demo and look at the row count below it. It hardly changes. Then switch to all 3,000 rows and see how long your device needed.",
        dev: "Use the time in the demo as a comparison between two settings on one device, not as a benchmark. These rows are nearly empty. Real ones with avatars, menus and images cost many times more.",
        interview: "A feed usually combines three things: an observer near the end that asks for the next page early, a window over what has loaded, and a saved scroll position, so that going back does not drop you at the top.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The rows you cannot see are not hidden. They are not there at all, until you scroll to them.",
        dev: "Find in page only finds what is in the page. So does a screen reader. Tell assistive technology the full size with `aria-setsize` and `aria-posinset`, keep the focused row alive when it scrolls away, and offer your own search.",
        interview: "It is not the first thing to reach for. A few hundred simple rows are fine. If typing is slow, first look at [what runs again when state changes](/explained/where-to-keep-state). A window hides that problem without fixing it.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Draw what can be seen, and keep the space for everything else.",
        dev: "Try `content-visibility` first. If you do build a window, plan for focus, search and going back.",
        interview: "Constant page size for unbounded data. The price is measuring rows, holding the scroll steady, and rebuilding accessibility that used to be free.",
      },
    },
    {
      type: 'deeperDive',
      content: "The page work being avoided here is explained in [from HTML to pixels](/explained/browser-rendering-pipeline).",
      links: [
        { label: "MDN: content-visibility", url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility' },
        { label: "MDN: aria-setsize", url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-setsize' },
      ],
    },
  ],
};

export default longLists;
