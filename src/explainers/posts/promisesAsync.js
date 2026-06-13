const promisesAsync = {
  slug: 'promises-and-async-await',
  title: 'Promises and Async/Await',
  promise: 'Async code is hard to read when written badly and effortless to read when written well. Here is the model that makes the difference.',
  category: 'javascript',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'PromiseTimeline',
  sections: [
    {
      type: 'what',
      content: 'A Promise is an object that represents the eventual result of an asynchronous operation. It starts in a "pending" state, then transitions to "fulfilled" (with a value) or "rejected" (with an error). Async/await is syntax that makes working with Promises look like synchronous code, without actually blocking execution.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'You order food at a restaurant. The waiter does not make you stand at the counter until your food is ready. They give you a buzzer (the Promise) and say "this will buzz when your order is ready." You go sit down and do other things. When the buzzer goes off (the Promise resolves), you go pick up your food. Async/await is like having a personal assistant who sits at the counter for you: you do not think about the waiting, you just know that when the assistant says "done," the food is ready.',
        dev: 'A Promise encapsulates an async operation and its three possible states. Promises are chainable: .then() and .catch() each return a new Promise, allowing sequential async operations without callback nesting. Async functions always return a Promise. The await keyword within an async function pauses that function\'s execution at the await point, schedules resumption as a microtask when the awaited Promise settles, and yields control back to the event loop. This allows other code to run while the async function is "waiting."',
        interview: 'Promises implement the Promises/A+ specification. The thenable interface (.then()) enables interoperability between Promise implementations. Under the hood, async/await desugars to Promise chains: the function before the first await runs synchronously; each await compiles to a .then() continuation. The async generator protocol (for await...of) extends this to streaming async sequences. Promises are microtask-scheduled: callbacks in .then() always run asynchronously (in the microtask queue), even if the Promise is already resolved.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Before Promises, asynchronous JavaScript required callbacks inside callbacks inside callbacks. Loading data, then processing it, then saving it produced deeply nested code that was nearly impossible to read, debug, or modify. Promises gave asynchronous operations a consistent interface and made chains of async operations readable. Async/await made them look like normal synchronous code, solving the readability problem almost completely.',
        dev: 'The callback pyramid of doom (callback hell) was the dominant async pattern pre-Promise. The problems were not just aesthetic: error handling required explicit callbacks at every level, concurrent operations were awkward, and the control flow was implicit and brittle. Promises standardize error propagation (unhandled rejections bubble up the chain), enable concurrent patterns (Promise.all), and compose cleanly. Async/await adds syntactic clarity without changing the underlying model.',
        interview: 'The Promises/A+ specification was the community-driven standard before native Promise support. The specification\'s key insight: defining .then() behavior in terms of the "resolution procedure" enables interoperability between different async libraries without requiring a common base class. This composability drove adoption. ES2015 standardized Promises natively; ES2017 added async/await. The combination eliminated the need for external async control flow libraries (async.js, bluebird) for most use cases.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'When you create a Promise, you pass it a function that receives two arguments: resolve and reject. You call resolve when the operation succeeds (with the result value) and reject when it fails (with an error). Once resolved or rejected, the Promise is settled and never changes state again. You attach callbacks to a Promise with .then() for success and .catch() for errors. Async/await wraps this: "await somePromise" pauses until the Promise resolves and gives you the value directly, and you use try/catch for errors instead of .catch().',
        dev: 'Promise.all([p1, p2, p3]) runs promises in parallel and resolves when all succeed (or rejects when any one rejects). Promise.allSettled waits for all, regardless of outcome. Promise.race resolves/rejects with the first settled Promise. Promise.any resolves with the first fulfilled Promise (rejects only if all reject). For sequential async operations where each depends on the previous, await in a loop or .then() chaining are appropriate. For parallel operations, create all Promises first, then await them: const [a, b] = await Promise.all([fetchA(), fetchB()]). Never await inside a loop if the operations are independent.',
        interview: 'Async/await error handling: unhandled Promise rejections propagate as uncaughtRejection events. Best practices: always either return a Promise chain (allowing callers to catch errors) or wrap in try/catch. A common pattern: void-returning async functions (event handlers) should catch all errors internally or use an error boundary, since their rejection cannot be caught by callers. Promise chains should always end with .catch(). Tools like ESLint\'s no-floating-promises rule enforce this statically.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'Watch the visualization above, especially step 5: a rejected Promise skips all .then() handlers and flows directly to the first .catch() handler. If .catch() returns a normal value (not a rejected Promise), the chain recovers and subsequent .then() handlers can run. This error propagation behavior is why Promise chains are safer than deeply nested callbacks: errors automatically bubble to the nearest handler.',
        dev: 'A common real-world pattern: fetching multiple independent resources in parallel: const [user, posts, comments] = await Promise.all([fetchUser(id), fetchPosts(id), fetchComments(id)]); This fires all three requests simultaneously and waits for all three. The total time is max(user_time, posts_time, comments_time) instead of sum. The sequential equivalent with three consecutive awaits takes the sum of all three times. For three 200ms requests, the difference is 200ms vs 600ms.',
        interview: 'Async iterators (for await...of) extend the Promise model to streams. An async iterable implements Symbol.asyncIterator, returning an object with a .next() method that returns a Promise resolving to {value, done}. This enables processing streams of async data with clean syntax. Node.js streams implement the async iterable protocol. The pattern is also used for paginated APIs: fetch the first page, process it, fetch the next page, process it, without buffering the entire dataset in memory.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The biggest confusion: async/await does not make code synchronous. It makes it look synchronous. The awaited operation still runs asynchronously. await just pauses that specific function until the result is ready, while other code continues to run. The function does not block the thread; it yields to the event loop. If you think of await as "pause everything," you will write correct-looking but incorrect code. Think of it as "yield control back to the caller until this Promise resolves, then resume here."',
        dev: 'The top async/await mistake: awaiting in a loop when operations are independent. This code is correct but slow: for (const id of ids) { const user = await fetchUser(id); users.push(user); } Each fetch starts after the previous one completes. The fix: const users = await Promise.all(ids.map(fetchUser)); All fetches start simultaneously. The correct use of await in a loop is when each iteration genuinely depends on the result of the previous one (pagination, sequential side effects).',
        interview: 'Promise cancellation is a common interview topic. Promises themselves are not cancellable once created. AbortController provides cancellation for fetch requests and other Web APIs. Pattern: const controller = new AbortController(); fetch(url, { signal: controller.signal }); controller.abort() cancels the fetch. The Promise rejects with an AbortError. For custom async operations, check if the abort signal is triggered within your Promise executor or use the signal.addEventListener("abort", ...) pattern. Libraries like p-cancelable provide a more ergonomic cancellable Promise abstraction.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'A Promise represents an eventual value. It starts pending, settles to fulfilled or rejected, and never changes after that. Async/await is syntax that makes Promise chains look like synchronous code without changing how they actually work. The mental model: await pauses the function, lets other code run, and resumes when the Promise settles. Use Promise.all for parallel operations. Use try/catch with async/await for error handling. These two patterns cover nearly all async code you will write.',
        dev: 'The Promise model is the foundation of all modern async JavaScript. Master these patterns: (1) Promise.all for parallel async operations (never await sequentially when operations are independent), (2) try/catch with async/await for error handling, (3) async iterators for streaming data, (4) AbortController for cancellation. The gotchas: unhandled rejections cause process crashes in Node.js, awaiting in loops serializes parallel operations, and every async function returns a Promise (callers must handle the returned Promise or rejection bubbles as unhandled).',
        interview: 'The Promise state machine is the basis of all JavaScript async behavior: pending -> fulfilled | rejected, unidirectional, irreversible. async/await compiles to a state machine implementing the same transitions. The execution model: await is a yield point that pauses the async function, schedules resumption as a microtask, and returns control to the caller. This is why Promise callbacks run after the current synchronous frame completes. For senior positions: be ready to explain the relationship between async/await, the event loop, and the microtask queue.',
      },
    },
    {
      type: 'deeperDive',
      content: 'The Promises/A+ specification defines the interoperability contract that makes Promises composable. JavaScript.info has the most comprehensive free tutorial on Promises, async/await, and error handling patterns. The "V8 Fast async functions" blog post explains how modern engines optimize async/await to have near-zero overhead compared to raw Promises. For the underlying theory, the concept of monads in functional programming formalizes the same composition pattern that Promises implement.',
      links: [
        { label: 'JavaScript.info: Promises', url: 'https://javascript.info/promise-basics' },
        { label: 'V8: Fast async functions and promises', url: 'https://v8.dev/blog/fast-async' },
      ],
    },
  ],
};

export default promisesAsync;
