const jsEventLoop = {
  slug: 'javascript-event-loop',
  title: "How the JavaScript Event Loop Works",
  promise: "One thread, a few queues, and a fixed order for who goes next.",
  category: 'javascript',
  publishedAt: '2026-06-01',
  featured: true,
  interactiveId: 'EventLoop',
  sections: [
    {
      type: 'what',
      content: "JavaScript does one thing at a time. Still, a page can load data, run timers and react to clicks without standing still. The event loop is the rule that decides what runs next, and it explains most \"why did this print first?\" puzzles.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "There’s one cook, who works through the list and never stops in the middle of a dish. When the list is done, the cook does everything on the sticky notes, and only then takes one thing from the counter. Promises are sticky notes. Timers and clicks wait on the counter.",
        dev: "Run the code to the end. Then empty the microtask queue, which holds promise callbacks and everything after an `await`. Then the browser may draw. Then take one task, such as a timer or a click, and start again:\n\n```\nconsole.log('a');\nsetTimeout(() => console.log('b'));\nPromise.resolve().then(() => console.log('c'));\nconsole.log('d');        // a d c b\n```",
        interview: "Microtasks that are added while the queue is being emptied run in the same round. So a promise that keeps scheduling another one can block drawing for ever, and a timer that does the same can’t.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "A page freezes while it sorts a huge list. Nothing is broken. The cook is busy with one enormous dish, and your click is waiting on the counter.",
        dev: "Cut long work into pieces and hand control back in between, for example with a short timer after every 200 rows. The whole takes slightly longer, and the page stays alive. Really heavy work belongs in a worker.",
        interview: "The classic question puts an `await` between two prints. Everything up to the `await` runs straight away. What follows it is a microtask, so the code after the function call comes first.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "\"Wait 0 milliseconds\" doesn’t mean now. It means as soon as everything before it is finished.",
        dev: "`async` doesn’t move work to another thread. A slow loop in an async function blocks the page just the same.",
        interview: "There’s more than one task queue, and the browser chooses between them. Only the order within one source is guaranteed, so don’t rely on a timer coming before a click.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Finish what you’re doing, then the promises, then one thing from the queue.",
        dev: "If the page stutters, look for a long task and cut it up.",
        interview: "Code, all microtasks, perhaps a frame, one task. Be able to apply that to any example.",
      },
    },
  ],
};

export default jsEventLoop;
