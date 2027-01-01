const promisesAsync = {
  slug: 'promises-and-async-await',
  title: "What Promises and await Do",
  promise: "A promise stands in for a value you do not have yet. What await does with it, and where errors go.",
  category: 'javascript',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'PromiseTimeline',
  sections: [
    {
      type: 'what',
      content: "Some things take a while, such as asking a server for data. A promise is an object that stands in for the answer until it arrives. `await` is a way to say \"carry on here when it’s there\".",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "It’s like the buzzer you get in a busy café. You don’t have the food yet, but you have something that will tell you when it’s ready, or that the kitchen has run out. In the meantime you can sit down and talk.",
        dev: "`await` only pauses the function it’s in. Everything else goes on. If the promise fails, `await` throws, so an ordinary `try` catches it:\n\n```\ntry {\n  const user = await getUser(id);\n  show(user);\n} catch (e) {\n  showError(e);\n}\n```",
        interview: "A promise settles once and never changes again. `then` always returns a new promise, and its callback always runs later as a microtask, even if the value is already there. That makes the order predictable.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "You need three things from the shop. If you walk there three times it takes three times as long. Send three people at once, and you only wait for the slowest.",
        dev: "The same in code. This takes as long as the slowest request, not as long as all three together:\n\n```\nconst [user, posts, photos] = await Promise.all([\n  getUser(id), getPosts(id), getPhotos(id),\n]);\n```",
        interview: "Know the four ways to combine them. `all` fails when one fails. `allSettled` waits for every one and tells you how each ended. `race` takes the first to finish either way, and `any` takes the first that succeeds.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "`await` doesn’t freeze the page. Only that one function is waiting.",
        dev: "An `await` inside a loop runs the requests one after the other. Sometimes you want that. Usually it’s just slow.",
        interview: "`forEach` ignores the promises an async callback returns, so the code after it runs too early. Use `for...of`, or `map` with `Promise.all`.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "It’s a buzzer for an answer you don’t have yet.",
        dev: "Start things together if they don’t depend on each other, and always decide who catches the error.",
        interview: "One outcome, always later, always a new promise. Most answers follow from these three.",
      },
    },
  ],
};

export default promisesAsync;
