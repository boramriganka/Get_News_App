const jsEventLoop = {
  slug: 'javascript-event-loop',
  title: 'The JavaScript Event Loop',
  promise: 'JavaScript can only do one thing at a time, yet it handles thousands of concurrent requests. Here is how that works.',
  category: 'javascript',
  readingTime: 5,
  publishedAt: '2026-06-01',
  featured: true,
  premium: false,
  interactiveId: 'EventLoop',
  sections: [
    {
      type: 'what',
      content: 'The event loop is the mechanism that lets JavaScript handle asynchronous operations in a single-threaded environment. JavaScript has one call stack: it can only run one piece of code at a time. The event loop coordinates a system of queues to ensure asynchronous callbacks run in the right order once the synchronous code finishes.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Imagine a chef who can only cook one dish at a time (single-threaded). They get an order for steak (which takes 20 minutes) and an order for salad (which takes 2 minutes). A bad chef starts the steak and then does nothing until it is done. A smart chef starts the steak, sets a timer, and while waiting, prepares the salad. When the timer goes off, the notification goes into a queue. The chef finishes the current task, then checks the queue, then handles the steak. The event loop is the system that manages the timers, queues, and the rule "finish what you are doing before checking the queue."',
        dev: 'The runtime environment (browser or Node.js) provides asynchronous APIs: setTimeout, fetch, I/O. When called, these operations run outside the JavaScript thread (in browser internals or OS). When complete, their callbacks are placed in the task queue (macrotask queue). The event loop checks: is the call stack empty? If yes, take the next callback from the microtask queue (Promises), drain all microtasks, then take one task from the task queue, run it, and repeat.',
        interview: 'JavaScript is single-threaded with an event-driven concurrency model. The concurrency model: call stack + heap + task queue + microtask queue + event loop. Web APIs (setTimeout, fetch, DOM events) execute outside the main thread. Their callbacks enter the task queue. Promises and queueMicrotask callbacks enter the microtask queue. The event loop tick: drain the call stack -> drain microtask queue completely -> take one macrotask -> drain microtask queue again -> render if needed. This ordering (microtasks before macrotasks) is specified in the HTML Living Standard.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Because JavaScript runs in an environment that needs to do many things: handle clicks, run animations, fetch data, respond to timers, all without freezing the UI. If JavaScript waited for each network request to complete before moving on, every page would freeze whenever it fetched data. The event loop is how JavaScript stays responsive: start a request, continue doing other things, and handle the response when it arrives, without ever needing multiple threads.',
        dev: 'The single-threaded model is actually an advantage for front-end development: no data races, no mutex locks, no concurrent modification problems. Your state is safe to modify without synchronization primitives. The cost is that any synchronous computation that takes too long blocks everything. This is why long-running JavaScript (like parsing 10MB of JSON synchronously) freezes the UI: nothing else can run while the call stack is occupied. Web Workers offload heavy computation to a separate thread, communicating back via the event loop.',
        interview: 'The event loop model is why async/await and Promise-based code is preferred over callbacks for complex asynchronous logic: it allows sequential-looking code that participates in the event loop correctly. The microtask queue\'s priority over the macrotask queue is a key source of surprising behavior: a Promise chain that never yields will starve the task queue, blocking setTimeout callbacks. This matters in scenarios like real-time UI updates where you need to balance Promise resolution with animation frames.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'Synchronous code runs on the call stack, one function at a time. When you call setTimeout, the browser starts a timer outside JavaScript. The rest of your script continues. When the timer fires, the callback is added to the task queue. When the current script finishes and the call stack is empty, the event loop checks the queue and runs the callback. Promises work similarly but use a separate, higher-priority queue called the microtask queue. Microtasks always run before the next timer callback.',
        dev: 'The queues in priority order: (1) Call stack: synchronous code runs here, must be empty before anything else runs. (2) Microtask queue: Promise callbacks (then/catch/finally), queueMicrotask(), MutationObserver callbacks. Drained completely before any macrotask runs. (3) Macrotask queue (task queue): setTimeout, setInterval, I/O callbacks, MessageChannel, script loading. One task runs per event loop iteration. (4) requestAnimationFrame callbacks run before the next paint, after microtasks but timing is tied to the display refresh rate. The rule: microtasks are processed to completion after each task, before the next task runs.',
        interview: 'Understanding the queueing model is required for correct async code. The execution order for this code: console.log("1"); setTimeout(() => console.log("2"), 0); Promise.resolve().then(() => console.log("3")); console.log("4"); Output: 1, 4, 3, 2. Reasoning: "1" and "4" are synchronous, run immediately. setTimeout callback goes to task queue. Promise callback goes to microtask queue. After synchronous code completes, microtask queue (3) runs before task queue (2). This ordering is critical for understanding race conditions between different async patterns.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'Press play on the kitchen above. Bread and water go out first, because they are quick jobs on the list. The salt comes next, because it was written on a note, and notes are done as soon as the list is finished. The steak comes last, even though it went in the oven before the note was written. In JavaScript the notes are Promise callbacks and the oven is setTimeout. Now keep the cook busy with potatoes: the steak is ready on time and still has to wait.',
        dev: 'A classic interview question: what does this print? async function foo() { console.log("b"); await Promise.resolve(); console.log("c"); } console.log("a"); foo(); console.log("d"); Answer: a, b, d, c. Reasoning: "a" is synchronous. foo() starts, prints "b", then hits await. The await yields, putting the rest of foo as a microtask. "d" is synchronous, prints next. Then the call stack empties, microtask runs, prints "c". The await keyword is precisely a yield point that releases the call stack and schedules resumption as a microtask.',
        interview: 'requestAnimationFrame (rAF) sits at a specific point in the event loop: after microtasks, before the next paint, and after macrotasks. This positioning is intentional: rAF callbacks see the latest DOM mutations from this iteration and can make additional changes that get batched into the same paint. Scheduling animations via rAF (rather than setTimeout) ensures smooth 60fps animations because callbacks are aligned with display refresh cycles, not executed at arbitrary times determined by timer precision.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The most common confusion: setTimeout(fn, 0) does not mean "run fn immediately." It means "add fn to the task queue after at least 0ms." But the task queue only runs when the call stack is empty. So if you have 10 seconds of synchronous code running, setTimeout(fn, 0) still waits all 10 seconds before fn has a chance to run. The "0ms" refers to the minimum delay before the callback is eligible to run, not when it will actually run.',
        dev: 'A subtle confusion: async functions look synchronous but participate in the event loop. Every await is a potential yield point. Code before the first await in an async function runs synchronously. Code after an await runs as a microtask when the awaited Promise resolves. This means async functions can run interleaved with other code. If you are modifying shared state in an async function, you cannot assume state is unchanged between the function call and the code after the first await.',
        interview: 'The "Zalgo" problem (mixing sync and async callbacks) is a classic event loop pitfall. If a function sometimes calls its callback synchronously and sometimes asynchronously, callers must handle both cases. This produces race conditions. The fix: always be asynchronous (use setImmediate or Promise.resolve().then() to defer even "instant" callbacks to the next microtask), or always be synchronous. Node.js provides process.nextTick() for deferring to end-of-current-operation but before I/O callbacks, which has a similar priority to the microtask queue.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'JavaScript does one thing at a time, but it coordinates asynchronous operations through a system of queues. Synchronous code runs first, always. Then microtasks (Promises) drain completely. Then one macrotask (setTimeout, I/O) runs. Then microtasks drain again. And so on. This is why Promise callbacks run before setTimeout callbacks. Understanding this ordering explains nearly every surprising async behavior in JavaScript.',
        dev: 'The event loop model: synchronous -> microtasks (drained completely) -> one macrotask -> microtasks (drained completely) -> repeat. The practical implications: never block the call stack with heavy synchronous computation (use Workers), prefer Promises over callbacks for sequencing async operations, and be aware that multiple awaits can interleave with other code. When debugging async ordering bugs, draw the queue explicitly and simulate the event loop tick by tick.',
        interview: 'The event loop is the foundation of all JavaScript async behavior. Interview-critical points: (1) the call stack must be empty for any async callback to run, (2) microtasks drain before macrotasks, (3) setTimeout(fn, 0) does not mean immediate execution, (4) async/await is syntactic sugar over Promises (microtask queue), not over setTimeout (macrotask queue), (5) long synchronous operations block rendering by preventing the event loop from processing UI updates in the rAF queue.',
      },
    },
    {
      type: 'deeperDive',
      content: 'Philip Roberts\' "What the heck is the event loop anyway?" is the canonical talk that made this model accessible to a broad audience. The HTML Living Standard\'s "Processing model" section is the authoritative specification for the event loop in browsers. Jake Archibald\'s "Tasks, microtasks, queues and schedules" article provides a detailed, interactive exploration of the ordering rules. For Node.js, the libuv documentation explains how the event loop is implemented outside the browser.',
      links: [
        { label: 'Jake Archibald: Tasks, microtasks, queues and schedules', url: 'https://jakearchibald.com/2015/tasks-microtasks-queues-and-schedules/' },
        { label: 'Philip Roberts: What the heck is the event loop?', url: 'https://www.youtube.com/watch?v=8aGhZQkoFbQ' },
      ],
    },
  ],
};

export default jsEventLoop;
