const fifthTask = {
  slug: 'node-thread-pool',
  title: "Why a Small File Read Has to Wait",
  promise: "Node runs your JavaScript on one thread and quietly keeps four more for other work. Fill those four, and unrelated things slow down.",
  category: 'node',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'PoolLab',
  sections: [
    {
      type: 'what',
      content: "Node is known for doing everything on a single thread. That is true of your code. Behind it sits a small group of helper threads that handle file access, some name lookups, and heavy jobs such as hashing passwords and compressing data. There are four by default, and everybody shares them.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A post office with one clerk at the front and four people in the back room. The clerk is quick, because anything slow goes to the back. Then four large parcels come in at once. Your single letter now waits behind them, and the clerk looks completely idle.",
        dev: "It is a fixed-size worker pool with one unbounded queue in front of it, shared by features that have nothing to do with each other.",
        interview: "Asynchronous tells you who waits, not how much can run at once. The caller is free. The work still needs a place to run, and there are four.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "A site can become slow at reading tiny files because many people are signing in. Nobody would guess those two are connected.",
        dev: "Your usual graphs look healthy. The event loop is quiet, the CPU may be moderate, and yet every request that touches a file takes 200 ms longer.",
        interview: "It tests whether you can go one step past \"Node is single-threaded\" without falling into \"Node is multi-threaded\". The useful answer names which work goes where.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Your code hands the job over and carries on. A free helper picks it up. If all four are busy, the job stands in line. When it is done, your code gets called back.",
        dev: "To the pool: nearly all of `fs`, `dns.lookup`, and the asynchronous forms of `crypto.pbkdf2`, `crypto.scrypt` and `zlib`. Not to the pool: ordinary network traffic. Sockets are watched by the operating system, which is why Node can hold thousands of connections with so few threads.\n\n```\nUV_THREADPOOL_SIZE=8 node server.js\n```\n\nIt is read once, at startup, so set it outside your code.",
        interview: "The pool belongs to libuv and there is one per process, so worker threads do not each bring their own. An outgoing HTTP call can end up in it as well, because the host name goes through `dns.lookup`, which calls the blocking `getaddrinfo`. A slow name server can then hold up your file reads.\n\nMore threads help when the work is waiting for a disk. For hashing, they help up to the number of cores and then only add switching.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, eight passwords are being hashed when someone asks for a tiny file. With four threads, the 5 ms read is ready after 205. Move to eight threads and it is 105. Take the passwords away and it is 5.",
        dev: "Measured, not modelled: eight `pbkdf2` calls on a machine with four cores, Node 22. With one thread they finished one by one, the last after about 1,550 ms. With the default four, all were done in about 540. With eight, about 460. One run each, so take them as rough. Doubling the threads past the core count bought very little.",
        interview: "To confirm it in production, time a small file read every second and plot it. If it climbs while the event loop delay stays flat, the pool is full. Then ask what is filling it before you ask for more threads.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The helpers do not run your JavaScript. They do specific jobs that are built into Node. A slow loop in your own code still blocks everything.",
        dev: "The synchronous versions, such as `readFileSync`, do not use the pool at all. They stop your one thread until they finish, and that is worse.",
        interview: "Raising the number is not free tuning. It is more memory, and it can shift the queue to a disk or a database that copes with it less well. Limit how many heavy jobs you start, or move them to a separate process.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Node has one front desk and a small back room, and the back room can fill up.",
        dev: "Know what uses the pool: files, `dns.lookup`, async crypto and zlib. Sockets do not.",
        interview: "Asynchronous is not the same as unlimited. Find the shared queue, measure the wait in it, and protect it from bulk work.",
      },
    },
    {
      type: 'deeperDive',
      content: "What the main thread does in the meantime is covered in [how the JavaScript event loop works](/explained/javascript-event-loop).",
      links: [
        { label: "Node.js: Don't block the event loop (or the worker pool)", url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop' },
        { label: "Node.js: UV_THREADPOOL_SIZE", url: 'https://nodejs.org/api/cli.html#uv_threadpool_sizesize' },
      ],
    },
  ],
};

export default fifthTask;
