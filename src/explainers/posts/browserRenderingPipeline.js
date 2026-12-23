const browserRenderingPipeline = {
  slug: 'browser-rendering-pipeline',
  title: "From HTML to Pixels",
  promise: "What the browser does between receiving your HTML and showing something, and which of your files make it wait.",
  category: 'frontend',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'RenderPathLab',
  sections: [
    {
      type: 'what',
      content: "A browser turns HTML into a page in a fixed order. It reads the HTML into a tree of elements, works out the styles, measures where every box goes, paints the boxes, and puts the painted layers together on screen. Some files hold up this line. Knowing which ones is most of front-end performance.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Think of printing a poster. You need the text and the style guide before you can lay anything out. Then you measure, then you ink, then you stack the sheets. If someone interrupts while you are still reading the text and says \"stop until my courier arrives\", that is a script tag.",
        dev: "Think of a build pipeline with cached steps. Change something early and everything after it runs again. Change only the last step and it is nearly free. Moving an element with `top` goes back to layout. Moving it with `transform` can be done in the last step.",
        interview: "Describe it as a dependency chain: DOM and styles feed layout, layout feeds paint, paint feeds compositing. Then name the two kinds of blocking. Those are the parts worth points.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It explains the blank screen. The browser usually has your words long before it is allowed to show them, because it is waiting for a file.",
        dev: "Most loading advice is one of three moves on this line: send less that blocks, let things load without blocking, or start important downloads earlier. If you know the order, you can work out which one a slow page needs.",
        interview: "The same model covers loading and animation. Loading is about reaching the first paint. Animation is about which steps have to run again every frame.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The browser reads HTML as it arrives, from the top. When it meets a stylesheet, it keeps reading but will not show anything yet. When it meets an ordinary script, it stops reading until the script has been fetched and run, because the script might change the page.",
        dev: "The rules for a script in the head:\n\n```\n<script src=\"a.js\"></script>        stops the parser\n<script defer src=\"a.js\"></script>  runs after parsing, in order\n<script async src=\"a.js\"></script>  runs as soon as it arrives\n```\n\nModule scripts behave like `defer`. A second, faster scanner looks ahead in the HTML and starts downloads early, so a blocked parser does not mean an idle network.",
        interview: "Stylesheets block painting, not parsing. But a script that follows a stylesheet waits for it, since it may ask for a computed style, so a slow stylesheet can stall the parser through the script.\n\nAfter layout, paint produces lists of drawing commands, and the compositor thread turns layers into the final image. A change to `transform` or `opacity` on its own layer can be handled there, without the main thread. Reading `offsetHeight` just after changing a style forces layout to happen at once.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, start with a plain script and slide its download time up. The first thing on screen gets later and later. Switch to `defer` and the slider stops mattering.",
        dev: "Then try the stylesheet. With `defer` on, the first paint is waiting for CSS, so inlining the few rules the first screen needs is what helps next. Fixing one bottleneck shows you the next, which is why you measure again after each change.",
        interview: "Set the script to `async` and make it arrive very early. It interrupts the parser, and the first paint is pushed back until it has run. So `async` does not mean free: it means no waiting for the download. The time spent executing still has to go somewhere.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The browser does not wait for the whole HTML file. It builds the page as the text arrives, which is why the top of a long page can show before the bottom exists.",
        dev: "`async` and `defer` both download in the background. The difference is when they run. Use `defer` for your own code, which needs the page and an order. Use `async` for something independent, like analytics.",
        interview: "Do not merge render-blocking and parser-blocking. CSS is the first, a plain script is the second. And painting is not compositing: painting decides what each layer looks like, compositing puts the layers in place.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "The page appears when the slowest thing in its way is finished. Put fewer things in its way.",
        dev: "Defer your scripts, keep the CSS for the first screen small, animate `transform` and `opacity`, and measure before and after.",
        interview: "Two kinds of blocking, a chain where early changes redo later steps, and one main thread shared by parsing, scripts, layout and paint. Connect that to [Core Web Vitals](/explained/core-web-vitals) and you have a complete answer.",
      },
    },
    {
      type: 'deeperDive',
      content: "The web.dev guide goes through each step with real traces. The Chrome team's four-part tour of a modern browser is the clearest explanation of which thread does what. Then record your own site in the Performance panel and look for the gap before the first paint.",
      links: [
        { label: "web.dev: Critical rendering path", url: 'https://web.dev/articles/critical-rendering-path' },
        { label: "Chrome: Inside look at modern web browser", url: 'https://developer.chrome.com/blog/inside-browser-part3' },
        { label: "MDN: The script element", url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script' },
      ],
    },
  ],
};

export default browserRenderingPipeline;
