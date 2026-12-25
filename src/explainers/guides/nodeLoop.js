/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/21-nodeLoop.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "the-event-loop-and-the-waiting",
  "title": "The Event Loop, and Who Does the Waiting",
  "category": "node",
  "promise": "One thread serves thousands of people because it hardly ever waits. Where the waiting goes, in what order things run, and what makes a server stall.",
  "chapters": [
    {
      "id": "one-slow-request-holds-up-the-rest",
      "title": "One slow request holds up the rest",
      "ask": {
        "q": "A request needs 40 ms of calculation. Five milliseconds in, another one arrives that needs 1 ms. When is the second answered?",
        "options": [
          "After about 1 ms",
          "After about 36 ms",
          "After about 6 ms"
        ],
        "answer": 1,
        "why": "It waits for the remaining 35 and then takes its own 1. Nothing can interrupt running JavaScript."
      },
      "body": "Most of what a server does is wait: for the database, for a file, for a slow phone to send the next piece. One way to deal with that is a thread per visitor, each of which spends its life asleep. Node does it the other way round. One thread runs your code, and whenever something has to be waited for, it hands that over and serves somebody else.\n\nThat works very well as long as each turn is short. The price is that turns are never interrupted. While your function calculates, no other callback runs, no timer fires, and no new request is even looked at. So the time a visitor waits depends on their own work and on everybody else's.\n\nThis is hard to see from inside. The second handler's own log says \"took 1 ms\", which is true. The 35 ms happened before it started. Averages hide it as well.\n\nWhat helps is to keep turns short. If a job is long, there are two ways. Cut it into pieces and give others a turn in between:\n\n```\nfor (let i = 0; i < rows.length; i += 500) {\n  work(rows.slice(i, i + 500));\n  await new Promise(setImmediate);     // let the others in\n}\n```\n\nThat takes a bit longer in total, but nobody is stuck. Or move it off the thread, to a worker, if it is really heavy. Cutting shares the time out more fairly. Only another thread adds more of it.\n\nThe common culprits are less dramatic than calculations: `JSON.parse` on a huge body, a regular expression that goes wrong on certain input, sorting a hundred thousand rows, or any function ending in `Sync`.",
      "trap": "`await Promise.resolve()` as a pause in a loop. It gives way to other promise callbacks and nothing else. Requests and timers still wait. Use `setImmediate`.",
      "interview": "Describe it as a queue with one server. Total wait is queue plus service time. Then the two remedies and the difference between fairness and capacity.",
      "play": {
        "type": "sort",
        "prompt": "Does it hold up everybody else?",
        "buckets": [
          "Holds up",
          "Does not"
        ],
        "items": [
          [
            "A loop over ten million numbers",
            0,
            "It is one long turn."
          ],
          [
            "await db.query(...) that takes two seconds",
            1,
            "The function waits, the thread does not."
          ],
          [
            "fs.readFileSync on a large file",
            0,
            "Sync means the thread waits."
          ],
          [
            "JSON.stringify of a 50 MB object",
            0,
            "Ordinary JavaScript, however built in it looks."
          ],
          [
            "setTimeout(fn, 60000)",
            1,
            "Nothing runs until it is due."
          ]
        ]
      },
      "cards": [
        [
          "Why does a 1 ms request take 36?",
          "It waited for the running JavaScript to finish first."
        ],
        [
          "How do you let I/O in during a long job?",
          "Do it in pieces with setImmediate in between."
        ]
      ]
    },
    {
      "id": "how-one-thread-watches-ten-thousand-sockets",
      "title": "How one thread watches ten thousand sockets",
      "ask": {
        "q": "How does Node find out that data has arrived on one of ten thousand connections?",
        "options": [
          "It checks each of them in turn, all the time",
          "It has a thread for each",
          "It asks the operating system once and sleeps until there is news"
        ],
        "answer": 2,
        "why": "There is one call for \"wake me when any of these has something\". The thread sleeps in it and uses no processor time."
      },
      "body": "Reading from a connection when nothing has arrived makes a thread wait. With thousands of connections, you do not want to wait for one in particular. You want to wait for any.\n\nOperating systems offer exactly that. You hand over a list of what you are interested in, once, and then make one call that sleeps until something happens. It returns with the ones that have news. On Linux it is called epoll, on a Mac kqueue. The loop is then: sleep, wake up, handle what is ready, sleep again. An idle Node process really does nothing.\n\nWhat you are told is \"ready\". It means that a read will give you something without waiting. It does not mean that a whole message or a whole request is there. There might be three bytes. You read what there is, keep it, and wait for more. If you do not take everything, the system will either tell you again or not, depending on how you asked, and getting that wrong is a classic way to lose track of data. Libraries handle this for you.\n\nWindows does it the other way round. You say \"read this, into here\", and are told when it has been done. The first style is called readiness, the second completion. libuv hides the difference, so your callback looks the same in both.\n\nOrdinary files do not fit in. To the system, a file on disk is always \"ready\", even when reading it takes milliseconds. So libuv uses real threads for files. That is why files and sockets behave so differently under load, and it gets its own chapter below.",
      "trap": "Believing that non-blocking means free. The bytes still have to be moved and your callback still has to run. What you save is a thread that sleeps for each visitor.",
      "interview": "Say readiness against completion, name epoll, and point out that ready is not complete. Then explain why files need threads.",
      "play": {
        "type": "walk",
        "prompt": "Three visitors are connected. Two have sent something.",
        "lanes": [
          "Node",
          "Operating system"
        ],
        "items": [
          [
            0,
            "Hands over the three connections: tell me when any of them has something."
          ],
          [
            0,
            "Falls asleep. It uses no processor time."
          ],
          [
            1,
            "Data arrives on the first and the third. It wakes Node and names those two."
          ],
          [
            0,
            "Reads what the first one sent and runs your handler."
          ],
          [
            0,
            "Reads what the third one sent. It is only half a request, so it keeps it."
          ],
          [
            0,
            "Asks again and goes back to sleep."
          ],
          [
            1,
            "The other half of the third one's request arrives."
          ],
          [
            0,
            "Now the request is complete, and your handler runs."
          ]
        ]
      },
      "cards": [
        [
          "What does \"ready to read\" promise?",
          "That a read will not wait. Not that a whole message is there."
        ],
        [
          "Why are files handled by threads?",
          "The system always calls a file ready, even when reading it is slow."
        ]
      ]
    },
    {
      "id": "the-journey-of-one-file-read",
      "title": "The journey of one file read",
      "ask": {
        "q": "`fs.readFile` is called for a big file. How many jobs does it give to the helper threads?",
        "options": [
          "One",
          "None",
          "Several, one after another"
        ],
        "answer": 2,
        "why": "Open, look up the size, read piece by piece, close. Each is a job of its own, and in between your thread has a turn."
      },
      "body": "Follow one call down and up again, and most of Node becomes clear.\n\nYou call `readFile`. Node's JavaScript checks your arguments. Wrong types fail right here, with an ordinary throw. It then crosses into C++, which fills in a form: which operation, which file, whom to tell. The form goes into a queue, and the call returns. Nothing has been read, and your next line runs.\n\nOne of the helper threads takes the form and makes the system call. It waits for the disk. That is what it is for. When it has an answer it writes it on the form and pokes the event loop, which may be asleep.\n\nOn your thread, the loop picks up the finished form and runs the code that belongs to it. For `readFile`, that code usually submits the next job: opened, now find the size, now read the first piece, now the next. When everything is there and the file is closed, your callback is queued, with the contents.\n\n```\nconst data = await readFile(\"menu.json\", \"utf8\");\n```\n\nSo the time you measure around that line is made of several parts: waiting for a free helper, the disk itself, waiting for your thread to be free, several times over, and turning the bytes into text at the end. A slow result does not have to be the disk's fault.\n\nIt also means that a large file does not occupy one helper from start to finish. Others get in between. But the whole content ends up in memory at once, and for that, streams are the answer.\n\nReading from a network connection looks the same in your code and skips the helpers completely. The operating system watches the socket.",
      "trap": "Thinking that the callback runs on the helper thread. It never does. Your JavaScript always runs on your own thread, which is why two callbacks cannot trample on each other in the middle of a line.",
      "interview": "Walk through the layers: JavaScript, bindings, libuv queue, pool thread, completion, loop, callback. Mention that it is several jobs and that sockets take another route.",
      "play": {
        "type": "order",
        "prompt": "One readFile, from your call to your callback.",
        "items": [
          "Your arguments are checked",
          "A job is put in the queue and the call returns",
          "A helper thread opens the file",
          "The loop is told, and asks for the first piece",
          "A helper reads pieces until the end",
          "The file is closed",
          "Your callback runs on the main thread"
        ]
      },
      "cards": [
        [
          "Which thread runs your fs callback?",
          "The main one. Helpers only do the native part."
        ],
        [
          "What can make a file read slow besides the disk?",
          "Waiting for a free helper thread, or for the main thread to be free."
        ]
      ]
    },
    {
      "id": "the-order-of-a-turn",
      "title": "The order of a turn",
      "ask": {
        "q": "Inside a file callback you call `setTimeout(a, 0)` and `setImmediate(b)`. Which runs first?",
        "options": [
          "b",
          "a",
          "It varies"
        ],
        "answer": 0,
        "why": "Immediates come right after the part of the loop that handles files. Timers come later in the same turn."
      },
      "body": "The loop goes round in a fixed order. What you usually need to know is this: first it handles input and output, which is where file and network callbacks run, and where it sleeps if there is nothing to do. Then come the callbacks from `setImmediate`. Then those for things that were closed. Then the timers that are due. Then it starts again.\n\nBetween any two callbacks, whichever part they are in, two small queues are emptied completely: first `process.nextTick`, then promises. They do not belong to a part of the loop. They come after every single callback.\n\nYou may have learned a drawing with timers at the top. That was right until Node 20. Since then, timers run after input and output. They still get one look before the first round, for the sake of old programs.\n\nNow you can work out the famous question. Inside a file callback, you are in the part for input and output. Next come immediates, then timers. So `setImmediate` always wins there. In the main file, outside any callback, it is open: it depends on whether a millisecond has passed by the time the loop first looks at the timers, and that depends on how busy the machine is.\n\n```\nfs.readFile(file, () => {\n  setTimeout(() => console.log(\"timer\"), 0);\n  setImmediate(() => console.log(\"immediate\"));   // always first here\n});\n```\n\nRely on that, and on first come, first served within one queue. Do not rely on more. If two things have to happen in order, say so in the code: await one, then do the other.",
      "trap": "Writing code that needs to win such a race. If it breaks when the machine is busy, it was already broken.",
      "interview": "Give the order with the Node 20 change, and state the guarantee together with its condition: inside an I/O callback. People who leave out the condition get the follow-up.",
      "play": {
        "type": "order",
        "prompt": "A file callback sets a timer of 0, an immediate, a promise and a nextTick. What runs, in order?",
        "items": [
          "The rest of the file callback",
          "The nextTick callback",
          "The promise callback",
          "The immediate",
          "The timer"
        ]
      },
      "cards": [
        [
          "Where does setImmediate always beat setTimeout 0?",
          "Inside an I/O callback."
        ],
        [
          "What runs between every two callbacks?",
          "The nextTick queue, then the promise queue, both until empty."
        ],
        [
          "What changed about timers in Node 20?",
          "They run after the I/O part of each round and no longer before it."
        ]
      ]
    },
    {
      "id": "two-queues-that-jump-the-line",
      "title": "Two queues that jump the line",
      "ask": {
        "q": "You rename a file from `.cjs` to `.mjs` and change nothing else. A promise callback now runs before a nextTick callback. Is that a bug?",
        "options": [
          "No, the file itself is already running inside a promise job",
          "Yes, nextTick always goes first",
          "It is random"
        ],
        "answer": 0,
        "why": "ES modules are run as part of promise work. That queue is being emptied when your code starts, so it is finished first."
      },
      "body": "Two queues get served before the loop moves on. One belongs to Node, filled by `process.nextTick`. The other belongs to V8, filled by promises, `await` and `queueMicrotask`. After an ordinary callback, Node empties its own, then V8's, and repeats until both are empty.\n\nThat is where \"nextTick comes before promises\" comes from, and it holds after ordinary callbacks. But if you are already in the middle of the promise queue, that queue is emptied first. A `nextTick` that you schedule from inside a `then` has to wait. An ES module's top level runs inside that queue, a CommonJS file does not. So the same lines print in a different order depending on the file's extension.\n\n```\nprocess.nextTick(() => console.log(\"tick\"));\nPromise.resolve().then(() => console.log(\"promise\"));\n// app.cjs: tick, promise\n// app.mjs: promise, tick\n```\n\nThe word \"empties\" is important. If a callback in one of these queues adds another, it is done in the same go. A function that keeps scheduling itself this way never lets the loop continue. No requests, no timers, 100 percent processor, and no single function that looks slow.\n\nAn `await` on something that is already finished is of this kind. It does not give the network a turn. If you want to let others in, use `setImmediate`.\n\nWhich one should you use? For \"after this code, but before anything else\", `queueMicrotask`, which works in browsers too. `nextTick` is still there because a lot of code depends on it, and the documentation now marks it as legacy. The name does not help: it runs before the next turn, and `setImmediate` runs in it.",
      "trap": "Recursion through promises as a way to \"not block\". It blocks everything except other promises.",
      "interview": "Two queues, two owners, emptied completely between callbacks. Then the exception inside a microtask and for ES modules, and starvation as the practical danger.",
      "play": {
        "type": "sort",
        "prompt": "Does the loop get a turn before it runs?",
        "buckets": [
          "Before the loop goes on",
          "The loop goes on first"
        ],
        "items": [
          [
            "promise.then(fn), already resolved",
            0,
            "The promise queue is emptied straight away."
          ],
          [
            "queueMicrotask(fn)",
            0,
            "The same queue."
          ],
          [
            "process.nextTick(fn)",
            0,
            "Node's own queue, also emptied first."
          ],
          [
            "setImmediate(fn)",
            1,
            "The next part of the loop."
          ],
          [
            "setTimeout(fn, 0)",
            1,
            "When timers are looked at."
          ],
          [
            "await somethingAlreadyDone",
            0,
            "It continues from the promise queue."
          ]
        ]
      },
      "cards": [
        [
          "How do you starve the event loop without a loop?",
          "Keep scheduling microtasks or nextTicks from within themselves."
        ],
        [
          "What should you use to give I/O a turn?",
          "setImmediate."
        ]
      ]
    },
    {
      "id": "how-late-a-timer-can-be",
      "title": "How late a timer can be",
      "ask": {
        "q": "You set a timer for 5 ms and then calculate for 25 ms. When does it fire?",
        "options": [
          "After 5 ms, in the middle of the calculation",
          "After 30 ms",
          "After about 25 ms"
        ],
        "answer": 2,
        "why": "The time is a minimum. It became due after 5 ms, but nothing can run until your code is finished."
      },
      "body": "A timer says \"not before\". It is kept in a list, and when the loop comes to timers it runs those whose time has passed. If your code, or anybody's, is busy at that moment, it is late.\n\nZero does not mean zero either. Node turns anything below 1 into 1 ms, and also anything above about 24.8 days, which is the largest number it can hold. A reminder set for next month fires at once, with a warning that nobody reads.\n\n`setInterval` asks for a regular beat and does not promise one. It does not look at whether your callback has finished. If it is an `async` function that takes three seconds, started every second, you soon have three of them running side by side. For work that must not overlap, set the next timer when the work is done:\n\n```\nasync function poll() {\n  await check();\n  setTimeout(poll, 1000);\n}\n```\n\nTimers are also how you give up on something, and here a different mistake is common. A page has 100 ms. The first step took 75. If the second step gets its own fresh timeout of 100, the total can be 175. Work with a deadline instead: a moment in time, not a duration. Each step may use what is left.\n\n```\nconst deadline = performance.now() + 100;\nconst left = () => Math.max(0, deadline - performance.now());\n```\n\nUse `performance.now()` for this and not `Date.now()`. The computer's clock can be corrected and jump. The other one only goes forward.\n\nAnd remember that a timer cannot stop a calculation. It needs a turn in order to say stop. If you want long work to be stoppable, check the time between pieces.",
      "trap": "Using a timer to wait \"until the other thing is surely done\". It works on your machine and fails on a slow one. Wait for the thing itself.",
      "interview": "Threshold, not appointment. Add the clamp, overlapping intervals, and the deadline against timeout point, which is what shows experience.",
      "play": {
        "type": "compare",
        "prompt": "Which one fits?",
        "items": [
          [
            "Repeat every second, never overlap",
            "setTimeout, set again at the end of each run. An interval starts the next one even if the last is still going."
          ],
          [
            "As soon as I/O has had a turn",
            "setImmediate. A timer of 0 is really 1 ms, and has to wait for its part of the loop."
          ],
          [
            "Give up after 100 ms in total",
            "One deadline shared by all steps. Pass on what is left, and use AbortSignal.timeout for the call itself."
          ],
          [
            "Run something in 60 days",
            "Not a timer. The process will be restarted before then, and the number is too large. Store the date and check it with a scheduled job."
          ]
        ]
      },
      "cards": [
        [
          "What does setTimeout(fn, 100) promise?",
          "Not before 100 ms. It can be much later."
        ],
        [
          "Timeout or deadline for several steps?",
          "A deadline. Each step gets what is left of it."
        ]
      ]
    },
    {
      "id": "the-four-helpers-in-the-back-room",
      "title": "The four helpers in the back room",
      "ask": {
        "q": "Four large password hashes are running. Someone asks for a tiny file. What happens?",
        "options": [
          "It waits until one hash is done",
          "It is read at once, files are quick",
          "It fails"
        ],
        "answer": 0,
        "why": "Both use the same four helper threads. All of them are taken."
      },
      "body": "Some work cannot be left to the operating system's watch list, because the system offers no way to be told about it. For that, libuv keeps a small group of threads. By default there are four.\n\nThey do nearly everything in `fs`. They do `dns.lookup`, which turns names into addresses the way the rest of your computer does. They do the asynchronous versions of slow cryptography, such as `pbkdf2` and `scrypt`, and compression with zlib. They do not do network traffic, and they do not run your JavaScript.\n\nAll of this shares one queue. That is how a wave of logins can make your images load slowly. The loop is quiet, the processor may be half idle, and files take 200 ms.\n\nYou can have more of them, with an environment variable that is read once at the start:\n\n```\nUV_THREADPOOL_SIZE=16 node server.js\n```\n\nWhether that helps depends on what they are doing. If they are waiting for a disk, more of them can wait at the same time. If they are calculating, there is no point in having more than you have cores. And whatever is behind them, a disk or a name server, may not like sixteen at once.\n\nWorker threads do not bring their own. The group belongs to the whole process, so ten workers reading files still share the same four.\n\nThere is a surprise in outgoing requests. Connecting to `api.example.com` first needs its address, which goes through `dns.lookup`, and so through this group. A slow name server can block all four and with them every file read in your program.",
      "trap": "Raising the number before finding out what fills the queue. Often it is one endpoint that does something heavy, and it belongs somewhere else.",
      "interview": "Say what uses it, that it is one per process, that the size is fixed at startup, and the DNS surprise. Then how you would prove it: a small file read, timed every second.",
      "play": {
        "type": "lab",
        "lab": "PoolLab"
      },
      "cards": [
        [
          "What uses libuv's thread pool?",
          "File operations, dns.lookup, async pbkdf2 and scrypt, and zlib. Not sockets."
        ],
        [
          "Do worker threads get their own pool?",
          "No. There is one for the whole process."
        ],
        [
          "How large is it by default?",
          "Four threads."
        ]
      ]
    },
    {
      "id": "why-the-script-will-not-end",
      "title": "Why the script will not end",
      "ask": {
        "q": "The last line has run. One promise never settles, and nothing else is pending. What does Node do?",
        "options": [
          "It waits for the promise",
          "It exits",
          "It prints a warning and waits"
        ],
        "answer": 1,
        "why": "A promise is just an object. Only open things such as timers, servers and running operations keep the process alive."
      },
      "body": "After your code has run, Node asks one question: is there anything that could still call me? An open server could. So could a timer, a connection, a file being read, or a child process. If there is at least one, it stays. When there are none, it leaves.\n\nA promise is not on the list. Nothing is going to resolve it, so waiting would be pointless. That is why a script can stop in the middle of an `await` without a word. If this happens at the top level of an ES module, Node at least exits with code 13 to tell you something was off.\n\nThe reverse is more common. A script has done its work and just sits there. A database connection is open, or an interval is still ticking. Close what you opened. To find it, ask:\n\n```\nprocess.getActiveResourcesInfo()    // [ 'TCPSocketWrap', 'Timeout' ]\n```\n\nSometimes you want something that does not count. A timer that sends statistics every minute should not keep a command-line tool open. `unref()` takes away its vote. The timer still works for as long as something else keeps the process going:\n\n```\nsetInterval(sendStats, 60_000).unref();\n```\n\nDo not confuse this with memory. `unref` is about whether the process stays. Whether the object can be cleaned up depends on who still refers to it.\n\n`process.exit()` ends everything at once, whatever is half done. A log line on its way to a file can be lost. It is better to set `process.exitCode = 1`, close things, and let Node leave when it is finished.",
      "trap": "Adding process.exit() at the end because \"it hangs otherwise\". Something is open. Find it, because it might be the reply you are still waiting for.",
      "interview": "Handles and requests keep the loop alive, promises do not. Then unref, and why process.exit can lose output.",
      "play": {
        "type": "sort",
        "prompt": "Does it keep the process running?",
        "buckets": [
          "Keeps it running",
          "Does not"
        ],
        "items": [
          [
            "A server that is listening",
            0,
            "A request may come at any time."
          ],
          [
            "A promise that never settles",
            1,
            "It is only an object."
          ],
          [
            "setInterval(fn, 1000)",
            0,
            "There will always be a next time."
          ],
          [
            "setInterval(fn, 1000).unref()",
            1,
            "It gave up its vote."
          ],
          [
            "An open database connection",
            0,
            "It is a socket."
          ],
          [
            "A listener on an event emitter",
            1,
            "Nobody is going to emit anything by itself."
          ]
        ]
      },
      "cards": [
        [
          "What keeps Node running?",
          "Open handles and running operations: servers, sockets, timers, file reads, child processes."
        ],
        [
          "What does unref() do?",
          "Lets the process exit even though that timer or server is still there."
        ]
      ]
    }
  ]
};

export default guide;
