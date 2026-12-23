const coreWebVitals = {
  slug: 'core-web-vitals',
  title: "What Core Web Vitals Measure",
  promise: "Three numbers for three annoyances: waiting, tapping something that does not answer, and text that jumps as you read it.",
  category: 'frontend',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'VitalsLab',
  sections: [
    {
      type: 'what',
      content: "Core Web Vitals are three measurements Google collects from real visits. LCP is how long until the largest thing on the first screen appears. INP is how long the page takes to react when you tap, click or type. CLS is how much the content moves about on its own. The targets are 2.5 seconds, 200 milliseconds and 0.1.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Picture a restaurant. LCP is how long the main dish takes. INP is how long before the waiter looks up when you raise a hand. CLS is whether someone moves your plate while you are eating. A place can do well at two and still ruin the evening with the third.",
        dev: "They cover three different phases. LCP is mostly network and render-blocking work. INP is main-thread work during use. CLS is layout. That is why one fix rarely moves all three.",
        interview: "Give each one a feeling and a number, then say where the number comes from: real Chrome users, at the 75th percentile. That last part is what separates these from a Lighthouse score.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "The old measurement was \"has the page finished loading\", and a page can finish loading and still be unusable. These three try to describe what the visit felt like.",
        dev: "They are worth fixing because people feel them. Google also uses them in ranking, but as one signal among many, and a relevant slow page can still beat a fast irrelevant one. Treat ranking as a bonus.",
        interview: "Averages hide the visitors who suffer most. Scoring the 75th percentile means three out of four visits must meet the target, so you cannot pass on the strength of your own laptop and office wifi.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The browser keeps notes during your visit. It notes when the biggest picture or block of text appeared, times every tap until the screen changes, and adds up any movement you did not ask for.",
        dev: "LCP keeps updating as larger elements appear, and stops at the first tap, scroll or key press. INP covers clicks, taps and key presses for the whole visit and reports close to the worst one. CLS scores each unexpected shift as the share of the screen affected times the distance moved, groups shifts into bursts, and keeps the worst burst.\n\nThe `web-vitals` library reports all three from your own visitors.",
        interview: "Details that come up. INP has three parts: input delay, processing time and presentation delay. On pages with many interactions, one outlier is ignored for every 50. CLS bursts last at most 5 seconds with gaps under 1 second, and shifts within 500 ms of an input are not counted. Public field data comes from the Chrome UX Report, a rolling 28-day window, so a fix takes weeks to show fully.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "Load the little shop above with all three problems on. The picture comes late, the button hangs, and the banner pushes the text down just as you reach for it. Turn them off one by one.",
        dev: "The usual fixes. LCP: do not lazy-load the hero image, give it `fetchpriority=\"high\"`, and cut server time. INP: do the visible update first, then the slow work.\n\n```\nbutton.onclick = async () => {\n  showSpinner();\n  await scheduler.yield(); // let the browser paint\n  recalculateEverything();\n};\n```\n\n`scheduler.yield` is not in every browser, so fall back to `setTimeout`. CLS: put `width` and `height` on images and reserve room for anything that arrives late.",
        interview: "Asked to fix a failing LCP, start with field data to see which pages and devices fail. Reproduce one in the lab, find the LCP element, and split its time into four: server response, delay before the resource starts loading, load time, and delay before it renders. Fix the largest part, then watch the field number. [From HTML to pixels](/explained/browser-rendering-pipeline) covers the render-blocking half.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A good Lighthouse score does not mean your visitors are happy. Lighthouse loads the page once, on a pretend phone. The vitals come from real people on whatever phone they own.",
        dev: "INP is not load time. A page can load fast and still have a button that freezes for half a second. Lighthouse cannot measure INP on a plain page load, because nobody pressed anything. It shows Total Blocking Time as a hint.",
        interview: "INP replaced First Input Delay in March 2024. FID only timed the wait before the first handler started, so a slow handler still scored well. If your notes say FID, they are out of date.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Show the main thing early, answer every tap quickly, and do not move what people are reading.",
        dev: "Use field data to decide what to fix and lab tools to work out why. If the two disagree, believe the field.",
        interview: "2.5 seconds, 200 milliseconds, 0.1, at the 75th percentile of real visits. Then talk about how you would find the cause, which is the part they are listening for.",
      },
    },
    {
      type: 'deeperDive',
      content: "The web.dev pages are written by the people who define the metrics and are kept up to date, thresholds included. The web-vitals source is short, and it is the quickest way to see how the edge cases are handled.",
      links: [
        { label: "web.dev: Web Vitals", url: 'https://web.dev/articles/vitals' },
        { label: "web.dev: Interaction to Next Paint", url: 'https://web.dev/articles/inp' },
        { label: "web-vitals on GitHub", url: 'https://github.com/GoogleChrome/web-vitals' },
      ],
    },
  ],
};

export default coreWebVitals;
