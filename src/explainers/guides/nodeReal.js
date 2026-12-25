/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/23-nodeReal.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "running-node-for-real",
  "title": "Running Node for Real",
  "category": "node",
  "promise": "More processors, lost updates, slow outliers, leaks, repeated jobs, and closing down without dropping anybody.",
  "chapters": [
    {
      "id": "giving-heavy-work-to-another-thread",
      "title": "Giving heavy work to another thread",
      "ask": {
        "q": "You move a slow database query into a worker thread. Does the server get faster?",
        "options": [
          "No, it was not blocking in the first place",
          "Yes, it no longer blocks",
          "Only with several workers"
        ],
        "answer": 0,
        "why": "The main thread was free while it waited. Workers help with calculation, not with waiting."
      },
      "body": "A worker is a second JavaScript world in the same process, with its own memory, its own loop and its own thread. It can calculate while your main thread answers requests, at the same time, on another core.\n\nIt does not share your variables. What you send is copied. That has a price, which grows with the size, and it means that changing the copy does nothing to the original.\n\n```\nconst worker = new Worker(\"./resize.js\");\nworker.postMessage(imageBuffer, [imageBuffer.buffer]);    // moved, not copied\nworker.on(\"message\", save);\nworker.on(\"error\", report);\n```\n\nThe second argument says \"give it away\". Moving a block of memory takes no time, whatever its size, but afterwards your side has nothing left. The length is 0. If both sides need to see the same bytes, there is `SharedArrayBuffer`, and then you need `Atomics` to keep them from getting in each other's way.\n\nStarting a worker takes some tens of milliseconds and some megabytes of memory. So do not start one for each request. Keep a small group, about as many as you have cores, and give them jobs from a queue. Limit the queue as well, or you have only moved the problem.\n\nIs it worth it? If a job takes less than a few milliseconds, sending it costs more than doing it. If it can be cut into pieces and is not in a hurry, do that. If it is a real calculation of 50 ms or more, workers are what you want.",
      "trap": "Expecting more file or hashing throughput. Workers share the one pool of helper threads.",
      "interview": "Isolates, copying against moving against sharing, a pool that is reused, and the test: is it calculating or waiting?",
      "play": {
        "type": "lab",
        "lab": "WorkerLab"
      },
      "cards": [
        [
          "What do worker threads help with?",
          "Calculation in JavaScript. Not waiting for databases or files."
        ],
        [
          "What happens to a buffer you transfer?",
          "The other side has it, and yours has length 0."
        ]
      ]
    },
    {
      "id": "starting-another-program",
      "title": "Starting another program",
      "ask": {
        "q": "A program you start prints a good-looking result and exits with code 1. Did it work?",
        "options": [
          "No",
          "Yes, the result is there",
          "You cannot know"
        ],
        "answer": 0,
        "why": "The exit code is how a program says whether it succeeded. Output is only output."
      },
      "body": "Sometimes the best tool is another program: ffmpeg, git, a Python script. Node can start it and talk to it through three pipes: input, output and errors.\n\nThere are several ways. `spawn` gives you the output as streams, for anything long or large. `execFile` collects the output and gives it to you at the end, up to a limit. `exec` does the same but runs your text through a shell. `fork` starts another copy of Node, with a channel for messages.\n\nThe shell is the dangerous part:\n\n```\nexec(`convert ${name} out.png`);              // name = \"x.png; rm -rf /\"\nexecFile(\"convert\", [name, \"out.png\"]);       // name is only ever a name\n```\n\nNever build a command line from something a visitor typed. Pass the arguments as a list.\n\nSeveral things can go wrong, and each has its own signal. `error` means the program could not be started at all, for instance because it does not exist. `exit` means it has ended, with a code, or with the signal that killed it. `close` comes when it has ended and its output has been read to the end. For a result, wait for `close`, then look at the code.\n\nRead what it prints, even if you do not need it. The pipe has a limited size. If nobody empties it, the program stops in the middle of a line and waits for you, and you wait for it.\n\n`fork` in Node is not the old Unix call of the same name. Nothing of your memory is copied. A new Node starts from the beginning and runs a file.\n\nCompared with a worker, a process costs more memory and starts more slowly. In return, it can crash without taking you along.",
      "trap": "Waiting for `exit` and reading an empty or cut-off result. The last output may still be in the pipe. `close` comes after it.",
      "interview": "Streaming against collected, shell against no shell, and the three events. Security first: arguments as a list.",
      "play": {
        "type": "sort",
        "prompt": "Which one would you use?",
        "buckets": [
          "spawn",
          "execFile",
          "fork"
        ],
        "items": [
          [
            "Turn a two-hour film into another format",
            0,
            "Lots of output over a long time."
          ],
          [
            "Ask git for the current commit",
            1,
            "One short line, collected for you."
          ],
          [
            "Run a Node script that reports progress in messages",
            2,
            "It comes with a channel."
          ],
          [
            "Follow a log with tail -f",
            0,
            "It never ends, so nothing can be collected."
          ]
        ]
      },
      "cards": [
        [
          "exit or close: when is all output there?",
          "close."
        ],
        [
          "Why execFile and not exec with user input?",
          "exec goes through a shell, which would carry out anything hidden in the text."
        ]
      ]
    },
    {
      "id": "using-all-the-cores",
      "title": "Using all the cores",
      "ask": {
        "q": "Four copies of your server each open 20 database connections. How many does the database see?",
        "options": [
          "20",
          "80",
          "5 for each"
        ],
        "answer": 1,
        "why": "Each copy is its own process, with its own everything. Limits multiply."
      },
      "body": "One Node process uses about one core for your JavaScript. If the machine has eight, seven are mostly idle. The usual answer is to run several copies of the whole server.\n\nThe `cluster` module does this on one machine. A first process starts the others and shares one port between them. On most systems, the first process accepts each connection and hands it on in turn. On Windows, the copies fetch connections themselves, and it can be quite uneven. If you run containers, you do the same one level higher: more containers, with a load balancer in front, and one process in each.\n\nWhichever it is, what is shared out is connections and not requests. A browser that keeps a connection open sends all its requests to the same copy. One busy client can keep one copy sweating while the others are bored. Look at the load of each copy, not only at the total.\n\nAnd everything in memory now exists several times. A cache is filled several times. A counter that allows 100 requests a minute allows 400. A login kept in a variable is unknown to the copy that gets the next request. Everything that must be common goes into something common, such as a database or Redis.\n\nThat is good for you anyway. A server that keeps nothing important in memory can be restarted, moved and multiplied without anybody noticing.",
      "trap": "Adding copies to a server that is slow because its database is. You now have four times as many questions for it.",
      "interview": "Processes share nothing, connections are balanced and not requests, and limits multiply. Then statelessness as the goal.",
      "play": {
        "type": "sort",
        "prompt": "You go from one copy to four. Does it still work as before?",
        "buckets": [
          "Still fine",
          "Changes"
        ],
        "items": [
          [
            "A page that is calculated anew for each request",
            0,
            "Nothing is remembered between requests."
          ],
          [
            "\"At most 100 requests a minute\", counted in a variable",
            1,
            "Each copy counts for itself, so 400."
          ],
          [
            "Logins kept in a Map",
            1,
            "Three of four copies do not know you."
          ],
          [
            "A cache of exchange rates",
            0,
            "Filled four times, but correct."
          ],
          [
            "Sending a daily email from a timer",
            1,
            "Four emails."
          ]
        ]
      },
      "cards": [
        [
          "What does a load balancer share out with keep-alive?",
          "Connections. All requests on one connection go to one copy."
        ],
        [
          "What must not live in memory with several copies?",
          "Logins, counters, locks: anything the others have to know."
        ]
      ]
    },
    {
      "id": "one-thread-and-still-a-race",
      "title": "One thread, and still a race",
      "ask": {
        "q": "JavaScript never runs two lines at once. Can two requests still overwrite each other's change?",
        "options": [
          "No",
          "Only with worker threads",
          "Yes, if there is an await between reading and writing"
        ],
        "answer": 2,
        "why": "While one waits, the other one runs. Both read the old number, and the second write erases the first."
      },
      "body": "Two people want the last seat. Each request reads \"1 left\", waits for something, and writes \"0 left\". Both get a ticket. No two lines ran at the same time. They only took turns, and the turns fell badly.\n\nBetween reading and writing you act on something that may no longer be true. Every `await` in there opens the gap. The remedy is to close it: decide and change in one step, in the place where the data lives.\n\n```\nUPDATE shows SET seats = seats - 1\nWHERE id = $1 AND seats > 0;          -- no row changed? sold out\n```\n\nIf you cannot put it in one statement, use a transaction and lock the row while you decide, or keep a version number and only write if it has not changed, trying again if it has.\n\nSometimes there is no shared data, and you just want fewer things at the same time. For that, a small queue is enough:\n\n```\nfunction limit(n) {\n  let running = 0;\n  const waiting = [];\n  const next = () => {\n    if (running >= n || !waiting.length) return;\n    running += 1;\n    const { job, done } = waiting.shift();\n    job().then(done.resolve, done.reject).finally(() => { running -= 1; next(); });\n  };\n  return (job) => new Promise((resolve, reject) => { waiting.push({ job, done: { resolve, reject } }); next(); });\n}\n```\n\nYou hand it functions and not promises, because a promise is work that has already begun. A limit of four still lets four overlap, though, so it is not a lock. And limit the waiting list too, or it will grow for as long as people keep coming.",
      "trap": "A lock in a variable, then a second copy of the server. Each copy has its own variable.",
      "interview": "Say what must always hold, \"never more tickets than seats\", and enforce it where the data is. One thread gives turns, not transactions.",
      "play": {
        "type": "lab",
        "lab": "LastSeatLab"
      },
      "cards": [
        [
          "What makes a lost update possible with one thread?",
          "An await between reading a value and writing the new one."
        ],
        [
          "Why pass functions and not promises to a limiter?",
          "A promise means the work has already started."
        ]
      ]
    },
    {
      "id": "the-slow-few",
      "title": "The slow few",
      "ask": {
        "q": "99 requests take 20 ms, one takes 2 seconds. What is the average?",
        "options": [
          "20 ms",
          "About 40 ms",
          "1 second"
        ],
        "answer": 1,
        "why": "99 × 20 plus 2,000, divided by 100. Nobody had a 40 ms request. The average hides the one person who waited."
      },
      "body": "Response times do not gather around a middle. Most are quick, and a few are very slow. So one number is not enough. Sort them all: the middle one is the median, and the one at 99 percent is the 99th percentile. The first tells you about a normal visit, the second about a bad one.\n\nBad ones are more common than they seem. If a page needs 50 requests and one in 100 is slow, about 40 percent of page views meet at least one.\n\nThen find out why. Two numbers from Node help you to split it. The event loop delay tells you how long callbacks have to wait for their turn. If it rises together with your slow requests, some JavaScript is hogging the thread, and a CPU profile will show which. If it is flat, look elsewhere: the helper threads, the connection pool, the database.\n\n```\nconst h = monitorEventLoopDelay();\nh.enable();\nsetInterval(() => { log(h.percentile(99) / 1e6, \"ms\"); h.reset(); }, 10_000);\n```\n\nThe values are in nanoseconds, hence the division. There is also event loop utilization, the share of time the loop was not idle. It is not the same as processor use. A thread that waits in a synchronous call counts as busy although the processor does nothing.\n\nThree rules for measuring. Never average percentiles from different servers. Merge the raw counts instead. Show errors next to times, since a timeout makes the times look better. And let your load test send at a steady rate, not wait for each reply, or it goes quiet exactly when the server is in trouble.",
      "trap": "Making the median faster when people complain. They are not in the median.",
      "interview": "Distribution over average, the fan-out effect, and a method: does loop delay move with it or not? Then the measuring traps.",
      "play": {
        "type": "lab",
        "lab": "TailLab"
      },
      "cards": [
        [
          "What does the 99th percentile mean?",
          "99 of 100 requests were at least this fast."
        ],
        [
          "What does event loop delay tell you?",
          "How long callbacks wait for their turn because other JavaScript is running."
        ],
        [
          "Why not average percentiles?",
          "The result is not a percentile of anything. Merge the counts."
        ]
      ]
    },
    {
      "id": "finding-a-leak",
      "title": "Finding a leak",
      "ask": {
        "q": "Memory goes up all day. What is the first thing to do?",
        "options": [
          "Repeat the same work several times and see if the floor keeps rising",
          "Take a heap snapshot in production",
          "Raise the memory limit"
        ],
        "answer": 0,
        "why": "First make sure that it is a leak. Memory that goes up and comes back down is normal."
      },
      "body": "Start with four numbers from `process.memoryUsage()`. `heapUsed` is your objects. `external` is memory outside the heap that they own, and `arrayBuffers` is the part of it used by buffers, already included. `rss` is everything the process has in memory. If `heapUsed` climbs, look for objects. If only `external` does, look for buffers. If only `rss` does, it may simply be the memory manager holding on to what it once needed.\n\nThen make it happen on purpose. Send the same thousand requests, wait, force a collection if you can, and write down the number. Again. And again. A flat floor is healthy, a staircase is a leak.\n\nNow ask who is holding on. Take a snapshot after warming up, run another round, take a second, and compare. The tools sort by what was added. Pick one and look at its retainers, the chain of references that leads from it back to something permanent. That chain is the answer: request, closure, listener, `process`.\n\n```\nnode --inspect server.js      # then open chrome://inspect\n```\n\nTwo sizes are shown. The shallow size is the object itself. The retained size is all that would go if it went. A tiny closure can retain a hundred megabytes.\n\nBe careful with snapshots. They stop the process, sometimes for many seconds, they need a lot of extra memory, and they contain everything: passwords, tokens, customers' data. Use a copy of the server, and delete the file afterwards. The debugging port gives anybody who reaches it full control, so never open it to the network.\n\nMost leaks turn out to be one of four: a cache without a limit, listeners added for each request, timers that nobody clears, or a list of \"pending\" things from which failed ones are never removed. Node warns you about the second: `MaxListenersExceededWarning`, at more than ten.",
      "trap": "Restarting the server every night. It may be the right thing for tonight. Write down that it is not a repair.",
      "interview": "A method in four steps: confirm with repeated load, pick the number that grows, compare two snapshots, follow the retainers. Add the warning about cost and secrets.",
      "play": {
        "type": "lab",
        "lab": "HeapLab"
      },
      "cards": [
        [
          "How do you tell a leak from normal growth?",
          "Repeat equal rounds of work. In a leak, the floor rises each time."
        ],
        [
          "What are retainers?",
          "The chain of references that keeps an object alive."
        ],
        [
          "Why are heap snapshots sensitive?",
          "They contain everything in memory, secrets included, and taking one stops the process."
        ]
      ]
    },
    {
      "id": "is-that-benchmark-true",
      "title": "Is that benchmark true?",
      "ask": {
        "q": "Client A needs 12 ms, client B 30 ms, for the same request. A stops its clock at the headers, B after the body. Which is faster?",
        "options": [
          "A",
          "You cannot tell",
          "B"
        ],
        "answer": 1,
        "why": "They measured different things. Compare the same moment, or do not compare."
      },
      "body": "Most benchmarks are wrong in some honest way. The question to ask is: what exactly was between start and stop?\n\nFor a request over the network it might be waiting for a free connection, looking up the name, connecting, agreeing on encryption, sending, the server's work, the first byte, and the rest of the body. One tool counts them all, another counts from the moment it has a connection. Both print \"latency\".\n\nBefore you compare, make everything else the same. The same server and the same reply. Bodies read in both cases. The same number of open connections. Both warmed up. Enough repetitions to see the spread and not only one number. And count failures, as a client that gives up early looks wonderful.\n\nThen check that the test machine is not the limit. A load generator that runs on one core at full speed is measuring itself.\n\nIf you need to see what really goes over the wire, `tcpdump` or Wireshark will show you: new connections, repeats, and pauses. With HTTPS you see that something is sent and when, but not what. For your own tests, Node can write down the session keys with `--tls-keylog=keys.txt`, and Wireshark can then read along. Treat that file like a password.\n\nA proxy that lets you look inside HTTPS is handy too, but it changes what you measure. It ends the connection and opens another.\n\nWrite the result as a sentence with its conditions: \"for 2 KB replies, on a local network, with 50 connections, B had a lower 99th percentile\". \"B is faster\" is not a result.",
      "trap": "Testing on your own laptop against a server on the same laptop. They fight for the same cores, and there is no network.",
      "interview": "Define start and stop, hold the rest equal, show the spread and the errors, and state the conditions with the result.",
      "play": {
        "type": "sort",
        "prompt": "Is it a fair comparison?",
        "buckets": [
          "Fair",
          "Not fair"
        ],
        "items": [
          [
            "Both read the whole body",
            0,
            "The same moment for both."
          ],
          [
            "One ran first, on a cold server",
            1,
            "The second one found warm caches."
          ],
          [
            "One keeps connections open, the other does not",
            1,
            "Unless that is what you want to compare."
          ],
          [
            "Failures are counted and shown for both",
            0,
            "A quick failure is not a quick reply."
          ],
          [
            "Each was run once",
            1,
            "You cannot see how much it varies."
          ]
        ]
      },
      "cards": [
        [
          "First question about any benchmark?",
          "What exactly was between start and stop?"
        ],
        [
          "What can you see of HTTPS from outside?",
          "That something is sent, when and how much. Not the contents."
        ]
      ]
    },
    {
      "id": "the-job-that-came-twice",
      "title": "The job that came twice",
      "ask": {
        "q": "A worker saves an order and crashes before it can say \"done\". What does the queue do?",
        "options": [
          "Nothing, the order is saved",
          "It hands out the same job again",
          "It deletes the job"
        ],
        "answer": 1,
        "why": "The queue only knows that nobody confirmed it. From where it stands, the job was never done."
      },
      "body": "Queues that do not lose anything have to repeat things. If no confirmation comes, the job goes to somebody else. This is called at-least-once delivery, and it is what you nearly always have. \"Exactly once\" is not something the queue can give you. You make it, by making a repeat harmless.\n\nSome things are harmless by themselves. Setting a status to \"paid\" twice changes nothing. Adding 50 to a balance twice does. For those, remember which jobs you have done. And here the order matters:\n\n```\nBEGIN;\nINSERT INTO done_jobs (id) VALUES ($1);      -- fails if it is a repeat\nUPDATE accounts SET balance = balance + 50 WHERE …;\nCOMMIT;\n```\n\nBoth in one transaction, so that either both happened or neither. If you write \"done\" first and then crash, the work is lost for ever, because every repeat is told that it has been handled. If you do the work first and then crash, it is done twice. A note in memory does not help at all, since the memory is gone.\n\nIf the effect is somewhere else, such as a payment company, your transaction does not reach it. Send them a key that stays the same for each repeat, if they support it. If they do not, write down that you are about to ask, and check afterwards what became of it.\n\nThe reverse problem is announcing something. You save an order and then want to send \"order created\". Crash in between, and nobody hears of it. Save the message in the same transaction, in a table of its own, and let a small program send whatever is in there. This is known as an outbox. It can send twice as well, if it crashes at the wrong moment. So the receivers need to cope with repeats too, and you are back at the first rule.",
      "trap": "Checking \"have I done this?\" and then doing it, as two separate steps. Two workers can both check, both see \"no\", and both do it.",
      "interview": "At-least-once plus an effect that is safe to repeat. The record and the effect in one transaction. Outside effects need a key and a check, and announcements need an outbox.",
      "play": {
        "type": "walk",
        "prompt": "A job arrives, the worker crashes, and the job comes again. The worker keeps a list of finished jobs.",
        "lanes": [
          "Queue",
          "Worker",
          "Database"
        ],
        "items": [
          [
            0,
            "Hands out job 17: add 50 to the balance."
          ],
          [
            1,
            "Starts a transaction."
          ],
          [
            2,
            "Notes \"17 done\" and adds 50, both in the same transaction."
          ],
          [
            1,
            "Crashes before it can confirm."
          ],
          [
            0,
            "Has heard nothing. Hands out job 17 again."
          ],
          [
            1,
            "Starts a transaction and tries to note \"17 done\"."
          ],
          [
            2,
            "Refuses, 17 is already there. Nothing is changed."
          ],
          [
            1,
            "Confirms the job."
          ],
          [
            0,
            "Removes it."
          ]
        ]
      },
      "cards": [
        [
          "Why do queues deliver twice?",
          "If no confirmation arrives, they cannot know whether the work was done."
        ],
        [
          "Where must the \"done\" note be written?",
          "In the same transaction as the work itself."
        ],
        [
          "What is an outbox?",
          "A table of messages saved together with the change, and sent afterwards by a separate program."
        ]
      ]
    },
    {
      "id": "running-out-of-time",
      "title": "Running out of time",
      "ask": {
        "q": "A request gives up after two seconds. The query it was waiting for takes ten. What does the database do?",
        "options": [
          "Goes on for ten",
          "Stops after two seconds",
          "It never started"
        ],
        "answer": 0,
        "why": "You stopped waiting. Nobody told the database."
      },
      "body": "Everything that waits needs a limit. Without one, a slow neighbour fills your server with requests that are all waiting, until there is no room for healthy ones.\n\nBut giving up and stopping are two things. This gives up:\n\n```\nawait Promise.race([query(), timeout(2000)]);\n```\n\nThe query is still running. If the visitor tries again, there are two, and then three. The slower the database gets, the more work it is given. This is how a small delay becomes an outage.\n\nSo pass the signal on, to everything that can take it:\n\n```\nconst signal = AbortSignal.any([req.signal, AbortSignal.timeout(2000)]);\nconst res = await fetch(url, { signal });\n```\n\nA timeout does not tell you that nothing happened. The payment may have gone through, and only the reply was late. You can repeat something only if repeating is safe. When you do, wait longer each time, add a little chance so that a thousand clients do not all come back in the same second, and stop after a few tries. A 400 or a 404 will not get better by repeating.\n\nGive the whole request one budget and not each step its own. If there are three layers and each tries three times, one click can become 27 queries. Repeat in one place.\n\nAnd sometimes the kindest answer is a quick no. A server that accepts everything serves everybody late. Reply with 503 when the queue is full, and serve the rest well.",
      "trap": "The same timeout at every level. The outer one should be the longest. Otherwise it gives up while the inner one is still trying.",
      "interview": "Waiting ends, work continues, unless a signal reaches it. Then retries with backoff and jitter, one budget, retry in one layer, and refusing early.",
      "play": {
        "type": "lab",
        "lab": "TimeoutLab"
      },
      "cards": [
        [
          "Does a timeout stop the work?",
          "No. It stops the waiting, unless you pass a signal to whoever does the work."
        ],
        [
          "Why add chance to the waiting time between tries?",
          "So that all clients do not come back in the same moment."
        ],
        [
          "Which errors should you not retry?",
          "Those that will not change, such as 400, 401, 403 and 404."
        ]
      ]
    },
    {
      "id": "closing-down-politely",
      "title": "Closing down politely",
      "ask": {
        "q": "You deploy a new version. The old process is told to stop while 40 requests are running. What should it do?",
        "options": [
          "Take no new ones, finish those 40, then exit",
          "Exit at once",
          "Ignore it"
        ],
        "answer": 0,
        "why": "Whoever is being served should not notice. But there has to be a limit to how long you wait."
      },
      "body": "A process is told to stop with a signal, `SIGTERM`. If you do nothing about it, it ends on the spot, and 40 people see an error with each deployment.\n\nLeaving well has an order. First say that you do not want any new visitors, so that the load balancer sends them elsewhere. It takes a few seconds for this to get around, so keep serving in the meantime. Then stop accepting connections. Finish what is running. Then close what you have used, the database and the queue, last, because the running requests still need them.\n\n```\nprocess.on(\"SIGTERM\", async () => {\n  ready = false;                          // the health check now says no\n  await sleep(5000);\n  const hard = setTimeout(() => process.exit(1), 20_000);\n  hard.unref();\n  await new Promise((done) => server.close(done));\n  await db.end();\n});\n```\n\nThe hard limit is there because something always hangs. Whoever runs you has a limit as well, 30 seconds in Kubernetes by default, and ends you without asking after that. Yours has to be shorter.\n\n`server.close` waits for running requests and, in current versions, closes connections that are idle. It knows nothing of WebSockets, background jobs or timers. You have to end those yourself.\n\nThere are two different questions about health. \"Are you alive?\" is a reason to restart you, if the answer is no. \"Can you take visitors?\" is a reason to send them elsewhere. If your database is away for a moment, you cannot take visitors, but a restart will not bring it back. If you mix up the two, one short hiccup restarts every copy you have.\n\nAnd a word on crashes. If an error comes up that nobody expected, the state of the process is unknown. Log it, and leave in the same orderly way. Do not carry on as if nothing had happened.",
      "trap": "Closing the database first. The 40 running requests all fail, and that is what you wanted to avoid.",
      "interview": "Unready, wait, stop accepting, drain, close resources, with a hard limit shorter than the platform's. Then liveness against readiness.",
      "play": {
        "type": "order",
        "prompt": "SIGTERM arrives. What do you do, in order?",
        "items": [
          "Tell the load balancer that you are not ready",
          "Keep serving for a few seconds until that has got around",
          "Stop accepting new connections",
          "Let the running requests finish",
          "Close the database connection",
          "Exit"
        ]
      },
      "cards": [
        [
          "What comes first on SIGTERM?",
          "Say that you are not ready, so that no new traffic is sent."
        ],
        [
          "Alive or ready: which failure should cause a restart?",
          "Alive. Not ready only means: send traffic elsewhere."
        ],
        [
          "Why a hard limit of your own?",
          "Something may hang, and the platform will end you abruptly after its own limit."
        ]
      ]
    },
    {
      "id": "a-slow-page-and-a-fast-database",
      "title": "A slow page and a fast database",
      "ask": {
        "q": "Six requests have their data after 12 ms. Building each page takes 20 ms. When does the last one get its page?",
        "options": [
          "After 132 ms",
          "After 72 ms",
          "After 32 ms"
        ],
        "answer": 0,
        "why": "One thread builds them one after another: 12 + 6 × 20. The database had finished long before."
      },
      "body": "Here is a case that uses most of what you have read. A page is slow. The log says the query took 110 ms, so everybody looks at the database. The database says 12.\n\nBoth are right. The code measured from sending the query until its own next line ran. But that line had to wait. The answer had arrived, and the thread was busy building pages for others. From inside your code, waiting for the thread and waiting for the database look alike.\n\nTo take it apart, note more moments: request arrived, query sent, data here, building started, building finished, reply sent. Put the event loop delay next to it. If the delay rises when the queries \"slow down\", it was never the queries.\n\nThen change one thing at a time. Build less, for instance 20 items and not 200. Keep the finished page, or the expensive part, for a few seconds. Be careful about what the copy depends on: language, currency, and whether somebody is logged in. A page saved for one person and shown to another is far worse than a slow one. Stream the page, so that the top is there early. Or move the building to more processes.\n\nMaking the query faster would have saved at most 12 of 132.\n\nThat is the habit worth taking away from all of this. Before you improve something, find out where the time is being spent, and whether it is work or waiting. Most of the time it is waiting, in a queue that nobody had drawn on the diagram.",
      "trap": "Adding a cache first. It hides the cause and gives you a new way to be wrong.",
      "interview": "Work through it out loud: what was measured, where could it have waited, which number would tell these apart, what is the smallest change. The method counts for more than the answer.",
      "play": {
        "type": "sort",
        "prompt": "It is slow. Where would you look?",
        "buckets": [
          "The main thread",
          "Somewhere else"
        ],
        "items": [
          [
            "Event loop delay rises with traffic",
            0,
            "JavaScript is in the way. Take a CPU profile."
          ],
          [
            "Loop delay is flat, small file reads take 200 ms",
            1,
            "The helper threads are full."
          ],
          [
            "All queries seem slow at once, the database says they were quick",
            0,
            "The answers are waiting for your thread."
          ],
          [
            "The other service says 5 ms, you measure 300, loop is calm",
            1,
            "Perhaps your connection pool is full."
          ]
        ]
      },
      "cards": [
        [
          "Why can a quick query look slow in your code?",
          "The answer has arrived, but the main thread is busy, so your next line has to wait."
        ],
        [
          "What do you find out before you optimize?",
          "Where the time goes, and whether it is work or waiting."
        ]
      ]
    }
  ]
};

export default guide;
