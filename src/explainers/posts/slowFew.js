const slowFew = {
  slug: 'averages-hide-slow-pages',
  title: "Why the Average Hides the Slow Pages",
  promise: "The dashboard says 28 milliseconds. A third of your visitors are waiting for 400. Both are true.",
  category: 'node',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'TailLab',
  sections: [
    {
      type: 'what',
      content: "Response times are not spread evenly around a middle. Most requests are quick and a few are very slow. An average blends the two into a number that nobody experienced. Percentiles show them separately: the 99th percentile is the time that 99 out of 100 requests stay within.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Nine friends arrive on time and one is two hours late. On average, everyone was twelve minutes late. That describes none of the ten people, and it does not help you decide when to serve dinner.",
        dev: "The mean is a summary for bell curves. Latency is a tall spike with a long tail to the right, often with a second bump where a timeout, a cache miss or a garbage collection lives.",
        interview: "p50 tells you about the ordinary path. p99 tells you about queues, retries and contention. They usually have different causes and different fixes.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "The slow few are not the same as few people. A page that needs many requests is as slow as its slowest one, so rare slowness spreads to almost everybody.",
        dev: "With 1 slow request in 100 and 50 requests per page, about 4 in 10 page views hit at least one. Your busiest users load the most, so they notice first.",
        interview: "It shows whether you think about distributions or about single numbers. Expect to be asked how p99 for a page relates to p99 for a service. It is worse, and you can work out by how much.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Sort all the times from fastest to slowest. The one in the middle is the median. The one 99 percent of the way along is the 99th percentile. Read both.",
        dev: "Record each duration with a clock that cannot jump, `performance.now()`, and put it into a histogram. In Node, look at two more things beside it: event loop delay from `monitorEventLoopDelay`, and the time spent waiting for the database. If requests slow down together with the loop, some JavaScript is hogging the thread. If the loop is calm, look further down.",
        interview: "You cannot average percentiles. The p99 of ten servers is not the mean of ten p99s. Merge the histograms and then compute it.\n\nWatch how the load is generated as well. A test client that waits for each reply before sending the next one goes quiet just when the server is stuck, so it records one slow request where real users would have had fifty. Send at a fixed rate and measure from the moment each request was due.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "Start with the demo as it is: 2 slow requests in 100, 20 requests per page. The median is 20 ms, the average 28. The 99th percentile is 400, and 33% of page views are slow.",
        dev: "Now set it to 1 in 100. The 99th percentile drops to 20 ms and looks perfect, although some people still wait for 400. Every percentile has a blind spot just beyond it. Keep the maximum on the chart too.",
        interview: "Suppose ten people open their dashboards at once. The database answers all of them in 9 ms, and building each page takes 25 ms of JavaScript. The last person waits 9 + 10 × 25 = 259 ms, because there is one thread. A faster database would hardly help.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The 99th percentile is not the worst case. One request in a hundred is slower than that, and nothing tells you by how much.",
        dev: "A calm graph can also mean that slow requests are being cut off. If you add a timeout, p99 improves and errors go up. Always show the two together.",
        interview: "For a small service, p99 over one minute may rest on two or three requests and jump around for no reason. Use a longer window or a lower percentile until there is enough traffic.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Ask about the slowest visitors, not the average one.",
        dev: "Histogram, p50, p99, maximum, and the error rate beside them. Never average percentiles.",
        interview: "The tail grows with fan-out: 1 minus (1 minus p) to the power n. Find out whether it is made of queueing, retries or real work before you fix it.",
      },
    },
    {
      type: 'deeperDive',
      content: "One frequent cause in Node is a queue that nobody is watching. [Why a small file read has to wait](/explained/node-thread-pool) has an example. For what visitors feel in the browser, see [what Core Web Vitals measure](/explained/core-web-vitals).",
      links: [
        { label: "Node.js: monitorEventLoopDelay", url: 'https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions' },
        { label: "MDN: performance.now()", url: 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now' },
      ],
    },
  ],
};

export default slowFew;
