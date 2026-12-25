/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/20-nodeCode.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "how-node-runs-your-code",
  "title": "How Node Runs Your Code",
  "category": "node",
  "promise": "From typing one command to machine code, memory and modules. What happens underneath the file you wrote.",
  "chapters": [
    {
      "id": "what-starts-when-you-type-node",
      "title": "What starts when you type node",
      "ask": {
        "q": "Which part of Node decides what `2 + 2` means?",
        "options": [
          "The event loop",
          "The JavaScript engine, V8",
          "The operating system"
        ],
        "answer": 1,
        "why": "Node does not define the language. It embeds an engine that does, and adds access to the world outside."
      },
      "body": "JavaScript as a language knows about numbers, functions and objects. It does not know what a file is, or a network, or a clock you can wait for. Those are provided by whatever is running it. In a browser that is the page, with its document and its events. On a server it is Node.\n\nSo Node is a host. Inside it is V8, the engine that also runs in Chrome, which reads your code, runs it and manages the memory for its objects. Next to it is libuv, a library written in C that talks to the operating system: files, sockets, timers, child processes, and the event loop that waits for all of them. A layer of C++ called the bindings joins the two. And on top is a large library written in JavaScript, which is what you use when you import `fs` or `http`.\n\nThere are a few more parts in the box. OpenSSL does the cryptography, zlib compresses, llhttp reads HTTP, c-ares looks up names, and undici is behind the built-in `fetch`.\n\nWhen you run `node app.js`, the shell finds the program and asks the system to start it. Node sets up V8 and libuv, reads your file, compiles it and runs it from top to bottom. Then it looks at whether anything is still pending. If there is, it waits and runs your callbacks as things finish. If not, it exits.\n\nThis picture settles the old argument about threads. All your own JavaScript shares one thread. The process around it has several: a few for file work and cryptography, a few that V8 uses to compile and to clean up memory. \"Node is single-threaded\" is true of your code and false of the program.",
      "trap": "Saying the event loop is part of V8. V8 has a queue for promises and nothing else. The loop belongs to the host: libuv in Node, the page in a browser.",
      "interview": "Name the four layers, say who owns what, and be precise about threads: one for your JavaScript, several in the process.",
      "play": {
        "type": "sort",
        "prompt": "Who is responsible for it?",
        "buckets": [
          "V8",
          "libuv",
          "Node's own library"
        ],
        "items": [
          [
            "Adding two numbers",
            0,
            "That is the language."
          ],
          [
            "Waiting for a socket to have data",
            1,
            "It asks the operating system."
          ],
          [
            "Running .then callbacks",
            0,
            "Promises belong to the language, so the engine has that queue."
          ],
          [
            "Deciding that a timer is due",
            1,
            "Timers are part of the event loop."
          ],
          [
            "Express-style request objects from http",
            2,
            "Written in JavaScript on top of the rest."
          ]
        ]
      },
      "cards": [
        [
          "What does Node add to JavaScript?",
          "Access to the outside: files, network, timers, processes, and the loop that waits for them."
        ],
        [
          "Who owns the queue of promise callbacks?",
          "V8, because promises are part of the language."
        ]
      ]
    },
    {
      "id": "where-a-function-goes-back-to",
      "title": "Where a function goes back to",
      "ask": {
        "q": "`total(40)` calls `fee(40)` and waits for its answer. Which one finishes first?",
        "options": [
          "total, it was called first",
          "fee, it was called last",
          "Both together"
        ],
        "answer": 1,
        "why": "The caller cannot finish until it has the answer, so the last one called is the first to finish."
      },
      "body": "Each call gets a small workspace: its arguments, its variables, and a note of where to continue when it returns. These workspaces are piled up. Call a function and one goes on top. Return and it comes off, and the one below carries on. That pile is the call stack.\n\n```\nfunction fee(price)   { return price * 0.05; }\nfunction total(price) { return price + fee(price); }\ntotal(40);   // 42\n```\n\n`total` is halfway through an addition when it needs `fee`. Its workspace waits, with 40 in it. `fee` returns 2, disappears, and `total` finishes the sum.\n\nThree everyday things follow from this. An error message with a list of functions is a photograph of the pile at that moment, newest at the top. A function that calls itself without end fills the pile, and you get \"Maximum call stack size exceeded\". And while anything is on the pile, nothing else can run. No click handler, no timer, no incoming request. The pile has to be empty first.\n\nNotice too that returning and printing are different things. If `fee` printed 2 but forgot to return it, you would see a 2 on the screen, and the total would be `NaN`.",
      "trap": "Reading a stack trace from the bottom. Start at the top and go down to the first line that is in your own code.",
      "interview": "Last in, first out, with one frame per call. Then connect it to the event loop: callbacks run only when the stack is empty.",
      "play": {
        "type": "order",
        "prompt": "total(40) calls fee(40). What happens, in order?",
        "items": [
          "total starts, with price 40",
          "total needs fee(40) and waits",
          "fee starts, with price 40",
          "fee returns 2 and disappears",
          "total adds 40 and 2",
          "total returns 42"
        ]
      },
      "cards": [
        [
          "What is in a stack frame?",
          "A call's arguments, its variables, and where to continue after it returns."
        ],
        [
          "When can the next callback run?",
          "When the stack is empty."
        ]
      ]
    },
    {
      "id": "handing-over-a-function",
      "title": "Handing over a function",
      "ask": {
        "q": "What is the difference between passing `report` and passing `report()`?",
        "options": [
          "None",
          "The second runs it later",
          "The first passes the function, the second runs it now and passes its result"
        ],
        "answer": 2,
        "why": "The brackets mean \"do it now\". Without them you hand over the function itself, for somebody else to call."
      },
      "body": "A callback is a function you give to other code so that it can call it. That is the whole idea. It says nothing about when. `[3, 1, 2].map(double)` calls it immediately, three times, before the next line. `setTimeout(report, 100)` calls it later, once. `server.on('request', handle)` calls it later, as often as requests come in. You have to read the documentation of whatever takes the callback to know which.\n\nBecause it may be called later, ask what it will see then. A callback sees variables, not copies of their values:\n\n```\nlet price = 20;\nsetTimeout(() => console.log(price), 100);\nprice = 25;            // prints 25\n```\n\nNode's own way of repeating this pattern is the event emitter. You register listeners by name and someone else announces the event. Two things about it catch people out. `emit` is synchronous: it calls every listener right there, one after another, before the next line. A slow listener slows down whoever announced the event. And the event named `error` is special. If nobody listens for it, emitting it throws, and that can end the process.\n\nListeners stay until you remove them. A listener on something that lives for ever, such as `process`, keeps alive everything that it can see. That is one of the most common memory leaks there are.",
      "trap": "Assuming that events are asynchronous. The thing that happens may arrive later, but the listeners themselves are called in a plain loop.",
      "interview": "Point out that \"callback\" and \"asynchronous\" are separate ideas, and back it up with map against setTimeout. Mention that emit is synchronous and that an unhandled error event throws.",
      "play": {
        "type": "sort",
        "prompt": "When is the callback called?",
        "buckets": [
          "Now, before the next line",
          "Later"
        ],
        "items": [
          [
            "items.map(fn)",
            0,
            "It needs the results to build the new array."
          ],
          [
            "setTimeout(fn, 0)",
            1,
            "Never before the current code is done."
          ],
          [
            "emitter.emit('sale'), for its listeners",
            0,
            "emit calls them one by one, right there."
          ],
          [
            "fs.readFile(path, fn)",
            1,
            "The file has to be read first."
          ],
          [
            "new Promise(fn)",
            0,
            "The function you pass to the constructor runs at once."
          ],
          [
            "items.sort(fn)",
            0,
            "Called many times while sorting."
          ]
        ]
      },
      "cards": [
        [
          "Is a callback always called later?",
          "No. That depends on the function you give it to. map calls it at once."
        ],
        [
          "What happens when error is emitted and nobody listens?",
          "It throws, which can end the process."
        ]
      ]
    },
    {
      "id": "errors-that-arrive-too-late-to-catch",
      "title": "Errors that arrive too late to catch",
      "ask": {
        "q": "You put `try/catch` around `fs.readFile(path, callback)`. The file does not exist. Does the catch run?",
        "options": [
          "Yes",
          "No, the error goes to the callback",
          "Only if the file is large"
        ],
        "answer": 1,
        "why": "By the time the file turns out to be missing, the function with the try has already returned. There is nothing left to catch it."
      },
      "body": "Throwing looks for a `catch` down the call stack, among the functions that are still waiting for an answer. When a callback runs later, that stack is gone. The code that started the work has finished and gone home.\n\nSo every asynchronous style needs its own way of saying \"it failed\". There are three in Node, and it matters which one you have in front of you.\n\nOld-style callbacks get the error as their first argument, and it is `null` when all went well. You have to look at it, and return, or your code carries on with nothing:\n\n```\nfs.readFile(path, (err, data) => {\n  if (err) return report(err);\n  use(data);\n});\n```\n\nPromises reject. With `await`, a rejection turns back into an ordinary throw at the line where you wait, so `try/catch` works again. But only if you wait. A promise that you start and forget is one whose error nobody sees, and in current versions of Node an unhandled rejection ends the process.\n\nEmitters and streams send an `error` event, on the object itself, at a moment you cannot predict. Attach the listener before you start the work.\n\nSome errors are thrown immediately, even by asynchronous functions: a wrong argument type, for example. That is a mistake in your code and not a failure of the operation, and it is best to let it be loud.\n\nAnd give the error to somebody who can do something about it. Catching it in the lowest function, logging it and returning `undefined` only moves the crash to a place where it is harder to understand.",
      "trap": "`return save()` inside a try, without await. The promise leaves the block before it fails, so the catch never sees it. Write `return await save()`.",
      "interview": "Explain it with the stack: catch works on functions that are still running. Then list the three channels and say what an unhandled rejection does today.",
      "play": {
        "type": "sort",
        "prompt": "How will you hear about it?",
        "buckets": [
          "try/catch",
          "first argument",
          "error event"
        ],
        "items": [
          [
            "await readFile('missing.txt')",
            0,
            "await turns the rejection back into a throw."
          ],
          [
            "fs.readFile('missing.txt', cb)",
            1,
            "The old style: callback(err, data)."
          ],
          [
            "A stream loses its connection",
            2,
            "It can happen at any time, so it is an event."
          ],
          [
            "JSON.parse('{oops')",
            0,
            "Ordinary code that throws on the spot."
          ],
          [
            "A server's port is already taken",
            2,
            "server.listen reports it with an error event."
          ]
        ]
      },
      "cards": [
        [
          "Why can't try/catch catch a callback's error?",
          "The function with the try has returned. Its place on the stack is gone."
        ],
        [
          "What does Node do with an unhandled rejection?",
          "By default it ends the process with an error."
        ]
      ]
    },
    {
      "id": "what-await-really-pauses",
      "title": "What await really pauses",
      "ask": {
        "q": "An async function reaches its first `await`. What happens to the code that called it?",
        "options": [
          "It waits as well",
          "It carries on with the next line",
          "It runs at the same time on another thread"
        ],
        "answer": 1,
        "why": "Only the async function stops. Its caller gets a promise and goes on immediately."
      },
      "body": "A promise is a receipt for something that is not ready. It starts as pending and changes once, to a value or to a reason why it failed. After that it never changes again. `then` says what to do afterwards and gives you a new promise for the result of that, which is why you can chain them.\n\n`await` is a way to write that without the chain. The function runs like any other until the first `await`. There it is put aside with all of its variables, and control goes back to the caller. When the promise settles, the rest is queued, and runs once the stack is empty.\n\n```\nasync function price() {\n  console.log(\"a\");\n  const p = await fetchPrice();\n  console.log(\"c\");\n  return p;\n}\nprice();\nconsole.log(\"b\");      // a, b, c\n```\n\nThe first part, up to the `await`, is ordinary code that runs straight away. If you put a heavy calculation there, making the function `async` helps nobody. The same goes for the function you give to `new Promise`.\n\nWatch for two mistakes in loops. `for (const id of ids) await load(id)` loads one after another, each waiting for the last. If they do not depend on each other, start them all and wait once:\n\n```\nconst all = await Promise.all(ids.map(load));\n```\n\nAnd if there are ten thousand of them, do not do that either, or you will start ten thousand requests in the same moment. `Promise.all` limits nothing. It only waits. Use a small pool that keeps, say, eight running.",
      "trap": "Forgetting an `await`. The code runs on with a promise where you expected a value, and `if (isAdmin(user))` is always true, because a promise is truthy.",
      "interview": "Say that it suspends the function and not the thread, that everything before the first await is synchronous, and that await in a loop is sequential. Then mention bounded concurrency.",
      "play": {
        "type": "order",
        "prompt": "price() from the example is called. In what order do these happen?",
        "items": [
          "a is printed",
          "price stops at await and hands back a promise",
          "b is printed",
          "The price arrives",
          "c is printed"
        ]
      },
      "cards": [
        [
          "What does await pause?",
          "Only the function it is in. The caller goes on."
        ],
        [
          "Does Promise.all limit how much runs at once?",
          "No. The work has started by the time you pass it in."
        ],
        [
          "How often can a promise change?",
          "Once, from pending to fulfilled or rejected."
        ]
      ]
    },
    {
      "id": "why-the-same-function-gets-faster",
      "title": "Why the same function gets faster",
      "ask": {
        "q": "You call a small function ten thousand times. What does V8 do with it?",
        "options": [
          "It interprets it the same way each time",
          "It remembers the results",
          "It watches it, then compiles it to faster and faster machine code"
        ],
        "answer": 2,
        "why": "It starts cheaply and spends effort only on code that turns out to be used a lot."
      },
      "body": "Turning JavaScript into good machine code takes time, and most code in a program runs once or twice. So V8 does not do it for everything. It starts by translating your function into bytecode, a compact set of simple instructions, and an interpreter carries those out. Quick to start, slow to run.\n\nWhile it does so, it takes notes. This addition has only ever seen whole numbers. That property has always been read from objects of the same layout. Code that runs more is moved up through better compilers: first a very quick one that hardly optimizes, then one in the middle, then the thorough one, called TurboFan, which uses the notes to leave out checks.\n\nLeaving out checks is a bet. If the notes say \"always numbers\", the compiled code adds numbers, with a small guard at the front. The day you pass in text, the guard fails, V8 throws that version away and goes back to the slower one, which handles everything. That is called deoptimization. The answer is always correct. It is only slower for a while.\n\n```\nconst add = (a, b) => a + b;\nfor (let i = 0; i < 1e5; i++) add(i, 1);   // becomes fast\nadd(\"a\", \"b\");                              // still right, back to slower code\n```\n\nWhat should you do with this knowledge? Mostly, write normal code. Call hot functions with the same kinds of values, and build similar objects the same way. Do not follow old lists of tricks, such as avoiding `try/catch`. Many are about a compiler that was removed years ago. The levels, their names and their thresholds change between versions, and nothing in your program should depend on them.\n\nAnd when you measure, let it warm up. A benchmark that runs each function once compares interpreters.",
      "trap": "Rewriting readable code to please the compiler without measuring. The bottleneck is usually a query, a queue or too much data.",
      "interview": "Tell it as tiers plus feedback plus guarded guesses. Say that deoptimization is a safety net and normal, and that only code bouncing back and forth is worth looking at.",
      "play": {
        "type": "walk",
        "prompt": "One function, called again and again.",
        "lanes": [
          "V8",
          "Your function"
        ],
        "items": [
          [
            0,
            "Reads the source and makes bytecode. Nothing fancy yet."
          ],
          [
            1,
            "Runs in the interpreter. Slow, but it started at once."
          ],
          [
            0,
            "Notices that it is called often and always with numbers."
          ],
          [
            1,
            "Runs as quickly made machine code."
          ],
          [
            0,
            "Compiles it properly, leaving out checks for anything but numbers."
          ],
          [
            1,
            "Runs at full speed."
          ],
          [
            1,
            "Is called with text. The guard at the front fails."
          ],
          [
            0,
            "Drops the fast version and continues in the slow one, with the right answer."
          ]
        ]
      },
      "cards": [
        [
          "Why doesn't V8 compile everything properly at once?",
          "Compiling costs time, and most code runs only a few times."
        ],
        [
          "What is deoptimization?",
          "Going back to slower code because an assumption, such as \"always numbers\", stopped being true."
        ]
      ]
    },
    {
      "id": "the-shape-of-an-object",
      "title": "The shape of an object",
      "ask": {
        "q": "You create a million objects. Half get `x` then `y`, half get `y` then `x`. Is there a difference for V8?",
        "options": [
          "No, they have the same fields",
          "Only the first is stored",
          "Yes, it sees two different layouts"
        ],
        "answer": 2,
        "why": "The order in which fields are added is part of the layout. Two orders, two shapes."
      },
      "body": "Finding `item.price` could mean searching through names each time. V8 avoids it. It gives each object a hidden description of its layout: which fields there are and where each one sits. Objects that got the same fields in the same order share one description. These are called hidden classes, or shapes.\n\nAt each place in your code where a field is read, V8 remembers the shape it saw last and where the field was. If the next object has the same shape, it goes straight there. If a place has seen two or three shapes, it checks a short list. If it has seen many, it gives up remembering and looks it up in a slower way.\n\n```\nfunction point(x, y) { return { x, y }; }     // always one shape\n\nconst p = {};\nif (hasY) p.y = 1;\np.x = 2;                                        // sometimes another shape\n```\n\nIn practice: create objects with all of their fields in one go, use `null` for a value that comes later, and keep the same field the same type if you can. If you have a changing set of keys, such as counts per word, use a `Map`. It is made for that, and an object with thousands of odd keys is not.\n\nThis matters in code that runs very often. For the ten settings you read at startup, write whatever is clear.",
      "trap": "Thinking that shapes have to do with memory leaks. They explain how a field is found. Whether an object is kept is about who still points at it.",
      "interview": "Hidden classes, inline caches, and the words one, few and many (monomorphic, polymorphic, megamorphic). Then say when you would care: hot paths, after measuring.",
      "play": {
        "type": "sort",
        "prompt": "Same shape as { id: 1, name: \"a\" }?",
        "buckets": [
          "Same",
          "Different"
        ],
        "items": [
          [
            "{ id: 7, name: \"b\" }",
            0,
            "Same fields in the same order. Values do not matter."
          ],
          [
            "{ name: \"b\", id: 7 }",
            1,
            "Same fields, another order."
          ],
          [
            "{ id: 7, name: \"b\", age: 3 }",
            1,
            "One field more."
          ]
        ]
      },
      "cards": [
        [
          "What decides an object's shape?",
          "Which fields it has and the order in which they were added."
        ],
        [
          "Many changing keys: object or Map?",
          "Map."
        ]
      ]
    },
    {
      "id": "memory-and-what-a-leak-is",
      "title": "Memory, and what a leak is",
      "ask": {
        "q": "You set `user = null`. Is the memory free now?",
        "options": [
          "Yes, immediately",
          "Only after a restart",
          "Only if nothing else still points to the object, and not until the collector runs"
        ],
        "answer": 2,
        "why": "You removed one arrow. The object stays as long as any other arrow leads to it."
      },
      "body": "You never free memory in JavaScript. A garbage collector does, by a simple rule: start from the things that are certainly in use, such as global variables and what is on the stack, and follow every reference. Whatever you can reach stays. Everything else is rubbish.\n\nV8 sorts objects by age, because most die young. New ones go into a small area where creating one costs almost nothing. When it is full, the few that are still in use are copied out and the whole area is wiped. Cleaning it costs only as much as what survived, so making lots of short-lived objects is cheap. Those that survive a couple of rounds move to a larger area, which is cleaned less often and with more effort. Much of that work is now done in small steps or on other threads, but some of it still stops your code.\n\nA leak in such a language is not memory that was forgotten. The collector does its job. The memory is held by something you forgot about: a list that only grows, a cache with no limit, a listener that was never removed, a timer that still runs.\n\n```\nconst seen = new Map();\napp.get(\"/\", (req, res) => {\n  seen.set(req.id, req);     // every request, for ever\n  res.send(\"ok\");\n});\n```\n\nThere is a limit. When the older area reaches it, the process dies with \"JavaScript heap out of memory\". How high it is depends on the version and the machine, so ask: `v8.getHeapStatistics().heap_size_limit`. In a container, set it yourself with `--max-old-space-size`, some way below the container's own limit, because buffers and other native memory come on top.\n\nOne popular simplification is wrong: that simple values live on the stack and objects on the heap. V8 stores small whole numbers directly in the place where a pointer would be, puts other numbers in different places depending on the situation, and keeps strings on the heap. Which one it picks is not something your code can rely on.",
      "trap": "Judging by one number. Memory goes up and down all the time. A leak is a rising floor after several rounds of the same work.",
      "interview": "Reachability first, generations second, then define a leak as unintended reachability with an example of each kind. How to find one is in the guide on running Node for real.",
      "play": {
        "type": "sort",
        "prompt": "Does it keep the request object alive after the reply?",
        "buckets": [
          "Keeps it",
          "Lets go"
        ],
        "items": [
          [
            "A Map entry that is never deleted",
            0,
            "The Map is reachable, so the entry is too."
          ],
          [
            "A local variable in a handler that has returned",
            1,
            "Nothing leads to it any more."
          ],
          [
            "A listener on process that uses req",
            0,
            "process lives for ever, and the closure sees req."
          ],
          [
            "A WeakMap with req as the key",
            1,
            "A weak reference does not count."
          ],
          [
            "A setInterval that uses req and was never cleared",
            0,
            "The timer is still going to need it."
          ]
        ]
      },
      "cards": [
        [
          "When can an object be collected?",
          "When nothing reachable points to it."
        ],
        [
          "Why are short-lived objects cheap?",
          "Cleaning the young area costs only as much as what survives."
        ],
        [
          "What is a leak in JavaScript?",
          "Memory still reachable from something you forgot: a cache, a listener, a timer."
        ]
      ]
    },
    {
      "id": "modules-and-why-one-can-run-twice",
      "title": "Modules, and why one can run twice",
      "ask": {
        "q": "Two files import the same `counter.js`. How many times does its code run?",
        "options": [
          "Twice",
          "Once, usually",
          "Once for each function it exports"
        ],
        "answer": 1,
        "why": "The first import runs it, and the result is kept. The next one gets the same thing. \"Usually\", because \"same\" means the same file on disk."
      },
      "body": "A module is a file with its own variables that says what it shares. Node has two systems for this. The older, CommonJS, uses `require` and `module.exports`. The newer, ES modules, uses `import` and `export` and is part of the language.\n\nWith `require`, Node turns the name into a full path, looks in its cache, and if the file is there returns what it exported. If not, it makes an empty `exports` object, puts that in the cache, wraps your code in a function and runs it. That is where `require`, `module` and `__dirname` come from: they are arguments of that wrapper.\n\nPutting it in the cache before running it is what lets two files require each other. The second one gets the first one's exports while they are still half filled. Sometimes that is fine, and sometimes you get `undefined` where a function should be.\n\nES modules work in three steps. Find and read all the files. Connect every import to the variable it refers to. Only then run them. So an import is a live link to the variable and not a copy, and tools can see what is used without running anything. In a cycle, using a `let` or `const` that has not been set yet is an error, which is at least honest.\n\nThe cache is by path, and that is where \"once\" breaks. If two packages need different versions of a third, there are two copies in `node_modules`, two paths, and two separate sets of variables. A connection pool or a settings object that you thought was shared exists twice.\n\n```\nexports.add = add;          // works, adds to the shared object\nexports = { add };          // does nothing useful, only renames a local variable\nmodule.exports = { add };   // works, replaces what is exported\n```\n\nWhich system a file uses depends on its name. `.mjs` is always the new one and `.cjs` always the old. For `.js`, the nearest `package.json` decides, with its `type` field. Mixing has become easier: `import` can load CommonJS, and since versions 20.19 and 22.12 `require` can load ES modules, as long as nothing in them waits at the top level.",
      "trap": "Changing one copy and wondering why the other did not notice. `npm ls package-name` shows how many copies you have.",
      "interview": "Compare them on three points: when they load, live links against a returned object, and how they behave in a cycle. Then mention that the cache works per file path.",
      "play": {
        "type": "sort",
        "prompt": "Which system is it?",
        "buckets": [
          "CommonJS",
          "ES modules"
        ],
        "items": [
          [
            "You can use __dirname",
            0,
            "It is an argument of the wrapper function."
          ],
          [
            "await works outside any function",
            1,
            "Called top-level await."
          ],
          [
            "Imports are linked before any code runs",
            1,
            "Which is what lets tools drop unused code."
          ],
          [
            "module.exports = something",
            0,
            "The object that require returns."
          ],
          [
            "import.meta.dirname gives the folder",
            1,
            "The newer replacement for __dirname."
          ]
        ]
      },
      "cards": [
        [
          "Why can a module run twice?",
          "The cache works by file path, and there can be two copies on disk."
        ],
        [
          "What does a CommonJS cycle give you?",
          "The other module's exports as they are so far, perhaps incomplete."
        ],
        [
          "Why does `exports = x` not work?",
          "It only points a local variable elsewhere. Node returns module.exports."
        ]
      ]
    },
    {
      "id": "works-here-fails-on-the-server",
      "title": "Works here, fails on the server",
      "ask": {
        "q": "The code runs on your laptop and says \"Cannot find module\" in the build. What is a likely reason?",
        "options": [
          "The build server has a slower disk",
          "You use a package that is not in your package.json",
          "Node was compiled differently"
        ],
        "answer": 1,
        "why": "Another package brought it along, and it happened to be within reach. A different install puts it somewhere else."
      },
      "body": "Three things work together, and each has one job. `package.json` says what you need, usually as a range: `^4.1.0` means 4.1.0 or anything newer below 5. The lock file says exactly what was chosen, for every package, with a fingerprint to check that nobody swapped the contents. `node_modules` is the result on this machine. Node itself only looks at the last one. It never downloads anything.\n\nWhen you import `chalk`, Node looks in `node_modules` next to your file, then in the folder above, and so on upwards. To save space, npm puts packages as high up as it can. So a package that you never asked for may lie within reach because something else needed it. It works until that something else changes.\n\nA package can also decide what may be imported from it, with an `exports` field. The file may exist on the disk and still be refused with `ERR_PACKAGE_PATH_NOT_EXPORTED`. That is on purpose: those paths are private.\n\nThe usual suspects, when it works for you and not elsewhere:\n\n```\nnpm ci                       # exact versions from the lock, not npm install\nnode -v                      # same version in both places?\nnpm ls the-package           # who brings it in, and how many copies?\nnode -p \"require.resolve('the-package')\"   # which file is really used?\n```\n\nCheck too whether the server installs without development packages, whether the lock file was committed, and whether a file name differs only in capitals. Your Mac does not care about `User.js` and `user.js`. Linux does.\n\nAnd a range is a hope. `^` assumes that everybody numbers their versions with care. The lock file is what gives you the same thing twice, so update on purpose, and run the tests when you do.",
      "trap": "Running `npm install` in the build. It is allowed to change the lock file. `npm ci` follows it or fails.",
      "interview": "Separate choosing versions (the package manager) from finding files (the runtime). Most of these problems are one mistaken for the other.",
      "play": {
        "type": "sort",
        "prompt": "Whose job is it?",
        "buckets": [
          "package.json",
          "lock file",
          "Node"
        ],
        "items": [
          [
            "Saying that you accept any 4.x",
            0,
            "A range is what you want, not what you get."
          ],
          [
            "Remembering that you got 4.1.7",
            1,
            "The exact version and its fingerprint."
          ],
          [
            "Looking upwards through node_modules",
            2,
            "It resolves names while running."
          ],
          [
            "Refusing a private path in a package",
            2,
            "It reads the exports field of that package."
          ]
        ]
      },
      "cards": [
        [
          "What does npm ci do differently?",
          "It installs exactly what the lock file says and fails if that does not match package.json."
        ],
        [
          "Why can an undeclared package work?",
          "npm placed it high up for another package, so it is within reach by luck."
        ]
      ]
    },
    {
      "id": "when-it-is-not-javascript-at-all",
      "title": "When it is not JavaScript at all",
      "ask": {
        "q": "You copy `node_modules` from a Mac to a Linux server. Most of it works. One image package crashes. Why?",
        "options": [
          "Images are different on Linux",
          "The folder is too large to copy",
          "It contains machine code made for the Mac"
        ],
        "answer": 2,
        "why": "JavaScript is text and runs anywhere. Compiled code is made for one kind of processor and one system."
      },
      "body": "JavaScript files are the same everywhere, because Node translates them on the spot. Some packages contain compiled C, C++ or Rust: image handling, databases, password hashing. Those files end in `.node`, and they are tied to the place they were built for.\n\nThree things have to match. The processor's instruction set, such as x64 or arm64. The operating system, with its own file format for programs and its own system calls. And the binary interface, which is the agreement about how compiled parts call each other: where arguments go, how big things are. Having the same processor is not enough. A Linux program does not start on a Mac with the same chip.\n\nFor add-ons there is one more: the interface to Node. Older add-ons talk directly to V8, which changes, so they have to be compiled again for each major version. Newer ones use Node-API, which stays compatible, so one build works in many versions of Node. It still has to match the system and the processor.\n\n```\nprocess.platform    // 'linux'\nprocess.arch        // 'arm64'\nprocess.versions.napi\n```\n\nSo install on the machine that will run it, or in the same container image. If you build on an Apple laptop for an x64 server, tell your container tool which platform you want.\n\nIs native code worth it? Going in and out costs time, since values have to be converted, so many tiny calls can be slower than plain JavaScript. A few big ones can be much faster. It does not free the event loop either: a native function called directly blocks like any other, unless its author moved the work to another thread. And a bug in it does not throw. It takes down the whole process.",
      "trap": "Calling a native function \"asynchronous\" because it is written in C++. Where it runs is a separate decision, made by whoever wrote it.",
      "interview": "List what must match: instruction set, operating system, binary interface, and the add-on interface. Then the trade: the crossing costs, crashes are fatal, and it blocks unless moved off the thread.",
      "play": {
        "type": "sort",
        "prompt": "Will this run on another kind of machine as it is?",
        "buckets": [
          "Runs",
          "Must be rebuilt"
        ],
        "items": [
          [
            "A package written only in JavaScript",
            0,
            "Text, translated on the spot."
          ],
          [
            "A .node file built for macOS arm64, on Linux arm64",
            1,
            "Same processor, other system."
          ],
          [
            "A WebAssembly file",
            0,
            "Made to be portable. The engine compiles it."
          ],
          [
            "An old add-on, after moving up a major version of Node",
            1,
            "Unless it uses Node-API."
          ]
        ]
      },
      "cards": [
        [
          "What must match for a compiled add-on?",
          "Processor, operating system, binary interface, and the version of the add-on interface."
        ],
        [
          "What does Node-API give you?",
          "One build that keeps working across versions of Node."
        ]
      ]
    }
  ]
};

export default guide;
