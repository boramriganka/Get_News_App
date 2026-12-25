/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/22-nodeBytes.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "bytes-streams-and-the-network",
  "title": "Bytes, Streams and the Network",
  "category": "node",
  "promise": "Data never arrives the way you picture it: in one piece, at the right speed, with a clear end. Eleven chapters on handling that.",
  "chapters": [
    {
      "id": "bytes-are-not-text",
      "title": "Bytes are not text",
      "ask": {
        "q": "How long is \"₹20\" in bytes, as UTF-8?",
        "options": [
          "3",
          "6",
          "5"
        ],
        "answer": 2,
        "why": "The rupee sign takes three bytes, the digits one each. Length depends on what you are counting."
      },
      "body": "A file or a network message is a row of numbers from 0 to 255. Text is an agreement about what those numbers mean. UTF-8 is the usual one: common Latin letters take one byte, many others two or three, and emoji four.\n\nIn Node, a row of bytes is a `Buffer`. It is a view onto a piece of memory that lies outside the ordinary heap, which is why a program can use a lot of memory while the heap looks small.\n\nSo \"length\" has several answers. `\"₹20\".length` is 3, because strings count in units of 16 bits. `Buffer.byteLength(\"₹20\")` is 5. And an emoji of a family can be one picture, eleven string units and twenty-five bytes. For a `Content-Length` header or a size limit, it is bytes you want.\n\nThree details are worth remembering. `Buffer.alloc(n)` gives you zeros. `Buffer.allocUnsafe(n)` is quicker and gives you whatever was in that memory before, possibly a piece of somebody else's request, so only use it if you overwrite every byte. And `subarray` does not copy. It gives you another view of the same memory:\n\n```\nconst small = big.subarray(0, 10);     // keeps all of big alive\nconst copy  = Buffer.from(small);      // ten bytes of its own\n```\n\nIf you keep ten bytes from each upload in a cache by way of `subarray`, you keep every upload.",
      "trap": "Turning each arriving piece into text on its own. A character can be cut in half. The demo shows what is left of it.",
      "interview": "Three kinds of length, what a Buffer is and where its memory lies, and the two traps: allocUnsafe and subarray.",
      "play": {
        "type": "lab",
        "lab": "ChunkLab"
      },
      "cards": [
        [
          "How do you get the size of a string in bytes?",
          "Buffer.byteLength(text)."
        ],
        [
          "Why can a tiny subarray keep a lot of memory?",
          "It is a view. The whole original stays alive."
        ],
        [
          "What is unsafe about allocUnsafe?",
          "The memory is not cleared, so it can contain old data."
        ]
      ]
    },
    {
      "id": "reading-a-file-by-hand",
      "title": "Reading a file by hand",
      "ask": {
        "q": "You read two bytes from position 0, giving the position yourself. Then you read again without one. Where does the second read start?",
        "options": [
          "At the end",
          "After the two bytes",
          "At the beginning"
        ],
        "answer": 2,
        "why": "A read with a position does not move the file's own bookmark. That one is still at 0."
      },
      "body": "`readFile` is a convenience. It opens, reads everything, and closes. Sometimes you need the parts: a 4 GB log of which you want the last page, or a file where a header tells you what comes next.\n\nOpening gives you a handle. A read then has four settings: which buffer to put the bytes in, where in that buffer to start, how many at most, and from which place in the file. If you give a place, you read from there. If you give `null`, you read from the file's own bookmark and move it forward.\n\n```\nconst file = await open(\"app.log\");\ntry {\n  const buffer = Buffer.alloc(1024);\n  const { bytesRead } = await file.read(buffer, 0, 1024, null);\n  use(buffer.subarray(0, bytesRead));     // not the whole buffer\n} finally {\n  await file.close();\n}\n```\n\n`bytesRead` can be less than you asked for. That is not an error. Zero means the end. Use only the part that was filled.\n\nWhoever opens closes, in a `finally`. Each process may only have so many files open, and when you have used them up you get `EMFILE` on something that has nothing to do with the mistake.\n\nHow you open matters immediately. `r+` opens an existing file for changes. `w` and `w+` empty the file the moment they succeed. `a` always writes at the end. `wx` fails if the file is already there, which is a good way to make sure that only one process creates it.\n\nTwo more surprises. Two `writeFile` calls to the same file without waiting for the first can mix. And \"written\" means that the system has accepted it. After a power cut it may be gone. If that matters, call `file.sync()`, and write to a new file that you rename at the end, so that nobody ever sees half of it.",
      "trap": "Reading \"EMFILE: too many open files\" as a problem with that file. You are leaking handles somewhere. Look for an open without a close.",
      "interview": "Own the handle, trust bytesRead, know which flags empty the file, and use write-then-rename for safety.",
      "play": {
        "type": "sort",
        "prompt": "What happens to a file that already has something in it?",
        "buckets": [
          "Kept",
          "Emptied"
        ],
        "items": [
          [
            "open(path, \"r+\")",
            0,
            "For reading and changing what is there."
          ],
          [
            "open(path, \"w\")",
            1,
            "Emptied on opening, even if you never write."
          ],
          [
            "open(path, \"a\")",
            0,
            "Writing goes to the end."
          ],
          [
            "open(path, \"w+\")",
            1,
            "The plus adds reading. It does not make it safe."
          ],
          [
            "writeFile(path, text)",
            1,
            "It uses \"w\" unless you say otherwise."
          ]
        ]
      },
      "cards": [
        [
          "What does bytesRead of 0 mean?",
          "The end of the file."
        ],
        [
          "How do you replace a file safely?",
          "Write a new one, sync it, then rename it over the old one."
        ]
      ]
    },
    {
      "id": "streams-a-little-at-a-time",
      "title": "Streams: a little at a time",
      "ask": {
        "q": "You send a 2 GB video with `readFile` and then `res.end(data)`. Fifty people watch. What is the problem?",
        "options": [
          "All of it is in memory, fifty times",
          "The disk is too slow",
          "HTTP does not allow it"
        ],
        "answer": 0,
        "why": "Each request loads the whole file before the first byte goes out. A stream holds only the piece it is working on."
      },
      "body": "A stream handles data in pieces, so the amount in memory does not depend on the size of the whole. The first piece is on its way before the last one has been read.\n\nThere are four kinds. A readable gives you data, like a file being read or a request coming in. A writable takes it, like a file being written or a reply. A duplex is both, with two separate sides, like a socket. A transform is a duplex in which what goes in comes out changed, like compression.\n\nYou connect them, and you rarely need to touch the pieces yourself:\n\n```\nimport { pipeline } from \"node:stream/promises\";\n\nawait pipeline(\n  createReadStream(\"access.log\"),\n  createGzip(),\n  createWriteStream(\"access.log.gz\"),\n);\n```\n\nIf you do want to look at the pieces, a readable works in a loop, and it goes at your speed:\n\n```\nfor await (const piece of stream) await handle(piece);\n```\n\nStreams can also carry objects in place of bytes, such as rows from a database. The limits then count objects, however large each one is.\n\nWhen not to use them: for a small settings file, `readFile` is simpler and you gain nothing. When a program has to see everything before it can begin, such as an ordinary JSON parser, a stream alone does not help either. Then set a limit on the size, or use a format with one record per line.",
      "trap": "Attaching a `data` listener \"just to look\" to a stream that is also piped somewhere. It starts the flow, and pieces can be gone before the other side is ready.",
      "interview": "Constant memory and an early first byte. Name the four kinds, and say when you would not bother.",
      "play": {
        "type": "sort",
        "prompt": "What kind of stream is it?",
        "buckets": [
          "Readable",
          "Writable",
          "Both"
        ],
        "items": [
          [
            "An incoming request on a server",
            0,
            "The visitor's data comes out of it."
          ],
          [
            "The reply you send",
            1,
            "You put data in."
          ],
          [
            "A network socket",
            2,
            "You can talk and listen, independently."
          ],
          [
            "gzip",
            2,
            "A transform: plain goes in, compressed comes out."
          ],
          [
            "fs.createReadStream(path)",
            0,
            "A source."
          ]
        ]
      },
      "cards": [
        [
          "Two advantages of a stream?",
          "Memory does not grow with the size, and the first piece arrives early."
        ],
        [
          "What is a transform stream?",
          "One where what you write comes out changed on the other side."
        ]
      ]
    },
    {
      "id": "when-the-writer-cannot-keep-up",
      "title": "When the writer cannot keep up",
      "ask": {
        "q": "`stream.write(piece)` returns `false`. What do you do?",
        "options": [
          "Send the piece again",
          "Close the stream",
          "Stop, and go on when `drain` comes"
        ],
        "answer": 2,
        "why": "The piece was accepted. `false` only means that the buffer has reached its mark."
      },
      "body": "Reading is often faster than writing. Whatever has been read and not yet written has to be somewhere, and that is your memory.\n\nA writable has a mark, the `highWaterMark`. For bytes it is 64 KiB by default in current versions of Node, and for objects 16. When the waiting data reaches it, `write` returns `false`. When it has been written, the stream sends `drain`. The polite writer stops in between.\n\nIt is only politeness. Nothing prevents you from going on. The stream accepts everything, and memory grows until something breaks.\n\n```\nfor (const row of rows) {\n  if (!out.write(format(row))) await once(out, \"drain\");\n}\n```\n\n`pipeline`, `pipe` and the `for await` loop all do this for you, which is the best reason to use them.\n\nOver a network the pressure goes on. If you stop reading from a socket, the system's buffer for it fills up, TCP tells the sender that there is no more room, and the program on the other side of the world slows down.\n\nA larger buffer does not solve anything if the difference lasts. It only takes longer to fill. If you cannot slow the source, because it is live, you must decide what to lose: drop old values, keep only the newest, or cut off whoever is too slow.",
      "trap": "Setting the mark higher when memory grows. If nobody looks at the return value, there is no mark.",
      "interview": "A threshold and not a limit. The signal is advisory, and the total time is set by the slowest part. Say what you do when the source cannot wait.",
      "play": {
        "type": "lab",
        "lab": "BackpressureLab"
      },
      "cards": [
        [
          "What does write() returning false mean?",
          "Accepted, but stop for now and wait for drain."
        ],
        [
          "Is highWaterMark a hard limit?",
          "No. The stream takes more if you keep writing."
        ]
      ]
    },
    {
      "id": "when-a-chain-breaks-in-the-middle",
      "title": "When a chain breaks in the middle",
      "ask": {
        "q": "A pipeline writes the first of two files and then fails. What about what has been written?",
        "options": [
          "It is undone",
          "It stays",
          "It depends on the size"
        ],
        "answer": 1,
        "why": "A pipeline cleans up the streams. It cannot take back effects that have already happened."
      },
      "body": "A chain of streams can break anywhere: the disk is full, the visitor closes the tab, the input is not valid gzip.\n\n`a.pipe(b)` passes data on and handles the pace, but not errors. If `b` fails, `a` stays open, with its file handle. If `a` fails, `b` waits for an end that never comes. Each needs its own `error` listener, or the process crashes. For a server that means a small leak for every visitor who leaves early.\n\n`pipeline` treats the chain as one thing. If any part fails, it closes all the others and tells you, once. With the promise version that is simply an error at your `await`:\n\n```\ntry {\n  await pipeline(source, transform, target, { signal });\n} catch (e) {\n  await unlink(tempPath).catch(() => {});\n}\n```\n\nWhat it cannot do is go back in time. Bytes that went to a file are in the file. Rows that were inserted are inserted. A reply whose first half has been sent cannot be turned into an error 500 any more. The header is gone. All you can do is cut the connection, so that the other side sees that something is missing.\n\nSo plan for half. Write to a temporary name and rename it when all is well. Insert inside a transaction. Give uploads a status that says \"complete\" only at the end.",
      "trap": "Adding one error listener at the end of a chain of pipes. It only hears the last stream.",
      "interview": "pipe against pipeline in one sentence each, then the point that cleaning up streams does not undo effects.",
      "play": {
        "type": "sort",
        "prompt": "The chain fails halfway. Is it cleaned up for you by pipeline?",
        "buckets": [
          "Cleaned up",
          "Your job"
        ],
        "items": [
          [
            "The file handle of the source",
            0,
            "pipeline destroys every stream in the chain."
          ],
          [
            "Half a file on the disk",
            1,
            "Write to a temporary name and rename at the end."
          ],
          [
            "The compression in the middle",
            0,
            "Closed with the rest."
          ],
          [
            "Rows already inserted in a database",
            1,
            "Use a transaction."
          ],
          [
            "A reply of which half has been sent",
            1,
            "The status has gone out. You can only end the connection."
          ]
        ]
      },
      "cards": [
        [
          "What do you gain with pipeline over pipe?",
          "Reports an error from any part and closes all the others."
        ],
        [
          "Can you send a 500 after half a reply?",
          "No. The status has gone. End the connection."
        ]
      ]
    },
    {
      "id": "where-a-message-ends",
      "title": "Where a message ends",
      "ask": {
        "q": "A client writes \"hello\" and then \"world\" to a TCP connection. What does the server receive?",
        "options": [
          "Two pieces, \"hello\" and \"world\"",
          "Any division of \"helloworld\"",
          "\"world\" may come first"
        ],
        "answer": 1,
        "why": "TCP keeps the order and nothing else. It is one long row of bytes, cut wherever it suits."
      },
      "body": "TCP gives you a reliable, ordered stream. If something is lost on the way, it is sent again, and later bytes wait for it. What it does not keep is where one `write` ended and the next began. On your own machine, each write often arrives as one piece, and so programs that depend on it pass all their tests.\n\nIf you want messages, you have to mark them. There are two ways.\n\nA separator: each message ends with a line break. Easy to read and to test. The message must not contain the separator, or it must be escaped. JSON on one line works well, since JSON writes a line break inside text as `\\n`.\n\nA length in front: four bytes that say how long the message is, then the message. Good for any kind of data. Check the number before you set aside memory for it, because an attacker can write \"four billion\".\n\nEither way, the reader keeps what is left over:\n\n```\nlet rest = \"\";\nsocket.setEncoding(\"utf8\");\nsocket.on(\"data\", (piece) => {\n  const lines = (rest + piece).split(\"\\n\");\n  rest = lines.pop();\n  if (rest.length > 65536) return socket.destroy();\n  lines.forEach(handle);\n});\n```\n\nAnd one more thing about \"arrived\". When TCP confirms your data, the other computer has it. Its program may not have read it, and may crash before doing anything with it. If you need to know that the order was saved, the program has to say so itself.",
      "trap": "Testing with one small message at a time. Write a test that sends the same bytes cut at every possible place. The result must always be the same.",
      "interview": "Order, not boundaries. Two ways of framing with a weakness each, a limit on what you keep, and the difference between delivered and processed.",
      "play": {
        "type": "walk",
        "prompt": "Two messages are sent, \"10 apples\" and \"5 pears\", with a line break after each.",
        "lanes": [
          "Sender",
          "Network",
          "Reader"
        ],
        "items": [
          [
            0,
            "Writes \"10 apples\" and a line break, then \"5 pears\" and a line break."
          ],
          [
            1,
            "Delivers \"10 app\"."
          ],
          [
            2,
            "No line break in it. Keeps \"10 app\" and does nothing."
          ],
          [
            1,
            "Delivers \"les\", a line break, and \"5 pe\"."
          ],
          [
            2,
            "Joins it to what it kept. One whole message: \"10 apples\". Keeps \"5 pe\"."
          ],
          [
            1,
            "Delivers \"ars\" and a line break."
          ],
          [
            2,
            "The second message is complete: \"5 pears\". Nothing is left over."
          ]
        ]
      },
      "cards": [
        [
          "What does TCP not preserve?",
          "The boundaries between your writes."
        ],
        [
          "Two ways to mark messages?",
          "A separator, or the length in front."
        ],
        [
          "What does a TCP confirmation prove?",
          "That the other machine has the bytes. Not that its program did anything."
        ]
      ]
    },
    {
      "id": "when-late-is-worse-than-lost",
      "title": "When late is worse than lost",
      "ask": {
        "q": "A game sends the player's position 30 times a second. Update 41 is lost. What do you want?",
        "options": [
          "Skip it and use 42",
          "Wait until 41 has been sent again",
          "Stop the game"
        ],
        "answer": 0,
        "why": "By the time 41 arrives again it is history. For things like this, waiting is worse than losing."
      },
      "body": "UDP is the other way to send data. Each packet travels by itself. It arrives as a whole or not at all, perhaps twice, perhaps before one that was sent earlier. There is no connection, and nobody tells you when something is lost.\n\nThat sounds like a poor deal, and for a bank transfer it is. For a voice call, a game or a live counter it fits, because old news is worthless. TCP would hold back update 42 until 41 has been sent again.\n\nYou then have to build what you need, and only that. For a live value, put a number on each update and ignore any that is not newer than the last:\n\n```\nif (update.n <= last) return;     // old or a repeat\nlast = update.n;\nshow(update.value);\n```\n\nThis only works because each update contains the whole state. If they were changes, \"plus 3\", a lost one would be wrong for ever.\n\nKeep packets small, below about 1,200 bytes, so that they are not split on the way. Do not send as fast as you can, because nothing will slow you down. And do not trust the sender's address, which is easy to fake. A small question that triggers a large answer is a tool for attacks.\n\nNames are looked up over UDP, and so runs HTTP/3, by way of QUIC, which builds reliability, encryption and separate streams on top. If you need more than numbered updates, use something like that. Do not build your own.",
      "trap": "Choosing UDP because it is \"faster\". It does not travel faster. It does not wait, and if you need to wait you will have to write that yourself.",
      "interview": "Message boundaries but no delivery, order or pace. Give the condition: whole states, not changes. Mention QUIC.",
      "play": {
        "type": "sort",
        "prompt": "TCP or UDP?",
        "buckets": [
          "TCP",
          "UDP"
        ],
        "items": [
          [
            "A file download",
            0,
            "Every byte, in order."
          ],
          [
            "Voice in a call",
            1,
            "A gap is better than a delay."
          ],
          [
            "A database connection",
            0,
            "Nothing may be missing."
          ],
          [
            "Position in a fast game",
            1,
            "Only the newest one counts."
          ],
          [
            "A chat message",
            0,
            "It has to arrive."
          ]
        ]
      },
      "cards": [
        [
          "What does UDP keep that TCP does not?",
          "The boundaries of each message."
        ],
        [
          "Why must each update hold the whole state?",
          "A lost change can never be made up for."
        ]
      ]
    },
    {
      "id": "turning-a-name-into-an-address",
      "title": "Turning a name into an address",
      "ask": {
        "q": "`ping db.local` works. `dns.resolve('db.local')` says it does not exist. Why?",
        "options": [
          "The network is down",
          "They ask different sources",
          "ping uses another port"
        ],
        "answer": 1,
        "why": "One asks your computer, which also looks in its own files. The other asks a DNS server directly."
      },
      "body": "Computers connect to addresses, people write names. There are two ways in Node to get from one to the other, and they can disagree.\n\n`dns.lookup` asks the operating system. That follows the whole policy of the machine: the `hosts` file, local names on the network, the order somebody has set, and also DNS. It is what `http`, `net` and `fetch` use when they connect. Under the surface it is a blocking call, so it runs on one of the four helper threads.\n\n`dns.resolve` sends a question to a DNS server and gives you the record. It knows nothing about your `hosts` file. It does not use the helpers. And it can ask for other kinds of record, such as where mail should go.\n\nIf you want to connect, use what everybody else uses, `lookup`. If you want to know what DNS says, use `resolve`.\n\n```\nawait lookup(\"localhost\");            // { address: \"::1\", family: 6 } perhaps\nawait resolve4(\"example.com\");        // what the DNS servers say\n```\n\n\"Localhost\" is a good example of trouble. It can mean `127.0.0.1` or `::1`. If your server listens on the first and your client tries the second, the connection is refused, although both are \"localhost\". Node now tries both kinds with a short delay in between, but in containers and older versions you will still meet this.\n\nNode does not remember answers. Every new connection asks again. The system may have a cache, and it may not. With many short connections, looking up names becomes a real cost and takes helper threads away from your files. Keeping connections open solves most of that.",
      "trap": "Blaming the server when only the first request is slow. Time the name lookup separately. It is often that.",
      "interview": "System policy against a DNS query, which one the clients use, and the thread pool consequence.",
      "play": {
        "type": "sort",
        "prompt": "Which one gives you that?",
        "buckets": [
          "dns.lookup",
          "dns.resolve"
        ],
        "items": [
          [
            "An entry in the hosts file",
            0,
            "It asks the operating system."
          ],
          [
            "Mail servers for a domain",
            1,
            "resolveMx: a DNS record."
          ],
          [
            "The address fetch will use",
            0,
            "It uses the system's answer by default."
          ],
          [
            "Work without using a helper thread",
            1,
            "It speaks to the DNS server over the network itself."
          ]
        ]
      },
      "cards": [
        [
          "What does http use to find an address?",
          "dns.lookup, the system's way, on a helper thread."
        ],
        [
          "Why can \"localhost\" fail?",
          "It can be IPv4 or IPv6, and the server may listen on only one."
        ]
      ]
    },
    {
      "id": "when-a-reply-is-really-finished",
      "title": "When a reply is really finished",
      "ask": {
        "q": "`fetch` returns a response with status 200. Do you have the data?",
        "options": [
          "Yes",
          "Only if it is small",
          "No, only the headers"
        ],
        "answer": 2,
        "why": "The status and headers come first. The body is a stream that may take much longer, or break off."
      },
      "body": "A request and a reply over HTTP each have three parts: a first line, headers, and perhaps a body. They arrive in that order, and the body in pieces.\n\nSo \"the reply has arrived\" can mean two moments. `await fetch(url)` continues when the headers are there. `await response.json()` continues when the last piece of the body is there. Between those the connection may break. If you only measure the first, your numbers are too good.\n\n```\nconst res = await fetch(url);\nif (!res.ok) throw new Error(`Status ${res.status}`);\nconst data = await res.json();\n```\n\nThe second line is there because `fetch` does not treat 404 or 500 as an error. It fails only when there was no proper reply.\n\nHow does the receiver know where the body ends? Either a header gives the length in bytes, or the body comes in chunks, each with its own size and an empty one at the end. If you write the length yourself and count letters in place of bytes, the reply is cut off, or the other side waits for bytes that never come.\n\nOn the server, `res.end()` means that you have nothing more to say. The event `finish` means that everything was handed to the system. `close` means that the connection is over, and it also comes when the visitor has left in the middle. If you want to know whether they got it, none of these is proof.\n\nFinally, read every body, or throw it away on purpose with `res.body?.cancel()`. An unread body keeps the connection busy, and it cannot be used again.",
      "trap": "`const data = (await fetch(url)).json()` without a second await. You get a promise, and the error shows up somewhere else.",
      "interview": "Two moments, headers and end of body. fetch rejects only on network failure, bodies must be consumed, and lengths are in bytes.",
      "play": {
        "type": "order",
        "prompt": "One fetch, from the call to the data.",
        "items": [
          "The name is looked up",
          "A connection is opened",
          "The request is sent",
          "The status and headers arrive, and fetch returns",
          "The body arrives in pieces",
          "json() has everything and returns the data"
        ]
      },
      "cards": [
        [
          "When does fetch resolve?",
          "When the headers have arrived. The body may still be on its way."
        ],
        [
          "Does fetch reject on a 500?",
          "No. Check res.ok."
        ]
      ]
    },
    {
      "id": "keeping-a-connection-open",
      "title": "Keeping a connection open",
      "ask": {
        "q": "A new HTTPS connection to a server 100 ms away. How long before the first byte of the reply, at least?",
        "options": [
          "100 ms",
          "300 ms",
          "200 ms"
        ],
        "answer": 1,
        "why": "One round trip to connect, one to agree on encryption, one for the request itself. With an open connection only the last remains."
      },
      "body": "Before the first request, two machines have to greet each other. TCP takes one round trip. Encryption with TLS 1.3 takes another. Then the request and its reply take a third. Over a long distance, most of the time of a small request is greeting.\n\nIf the connection stays open, the next request pays only its own round trip. Browsers have always done this. In Node, the built-in `http` client has kept connections since version 19, and `fetch` does so as well. In older versions you have to ask for it, and there are still many services that greet their database for every query.\n\nOpen connections are kept in a pool, and pools have limits. With HTTP/1.1, one connection handles one request at a time. If you allow ten and send thirty, twenty wait, inside your own process. From the outside it looks as if the other server were slow. The first thing to check is your own queue.\n\n```\nconst agent = new https.Agent({ keepAlive: true, maxSockets: 50 });\n```\n\nHTTP/2 can carry many requests over one connection at the same time, which does away with most of this. Node's built-in clients speak HTTP/1.1 unless you ask for more.\n\nOne rare error comes with it. The server closes a connection that nobody has used for a while. If your request leaves at the same moment, you get `ECONNRESET`. The request was probably never seen, but you cannot be sure. Repeat it if repeating is harmless. And let the client give up idle connections a bit sooner than the server does.",
      "trap": "Creating a new Agent or a new database client inside the request handler. Each one starts with an empty pool, so nothing is ever used again.",
      "interview": "Count round trips. Then the pool limit as a hidden queue in your own process, and the idle-close race.",
      "play": {
        "type": "lab",
        "lab": "ReuseLab"
      },
      "cards": [
        [
          "How many round trips for a first HTTPS request with TLS 1.3?",
          "Three: TCP, TLS, and the request."
        ],
        [
          "Your outgoing request is slow, their server says it was quick. Where was it?",
          "Perhaps in your own queue, waiting for a free connection."
        ]
      ]
    },
    {
      "id": "how-https-knows-who-it-is-talking-to",
      "title": "How HTTPS knows who it is talking to",
      "ask": {
        "q": "A certificate is valid and signed, but for `shop.example`. You asked for `bank.example`. What should happen?",
        "options": [
          "Accept it, it is signed",
          "Refuse it",
          "Accept it but warn"
        ],
        "answer": 1,
        "why": "A real certificate for somebody else is exactly what an attacker would have. The name must match."
      },
      "body": "Encryption without knowing who is on the other end is of little use. You would have a private conversation with a thief. So TLS does two things at the beginning: it agrees on a secret, and it checks the server's identity.\n\nThe secret first. Both sides make up a temporary key pair and send each other the public half. From that, each can work out the same secret, and somebody listening cannot. Since the keys are thrown away afterwards, recording today's traffic and stealing the server's key next year gets you nothing.\n\nThen identity. The server sends a certificate: a public key together with the names it is for, signed by an authority. And it signs the conversation so far, which proves that it holds the matching private key. Your side checks three things. The chain of signatures leads to an authority that your computer trusts. The dates are right. The name is the one you asked for.\n\nAfter that, everything is encrypted with fast, ordinary encryption that also notices any change.\n\nMind the words. A signature does not hide anything. It proves who wrote it and that it was not altered. Encryption hides.\n\nThe best-known mistake is this line, added to make an error go away on a test server:\n\n```\n{ rejectUnauthorized: false }     // accepts anybody\n```\n\nIt switches off every check. If you have your own test authority, tell Node to trust it, with the `ca` option or the `NODE_EXTRA_CA_CERTS` variable.\n\nCertificates run out. It is a common reason for large outages, and the easiest to avoid: renew them automatically, and set an alarm for the day that fails.",
      "trap": "Saying that the certificate encrypts the data. It proves identity. The secret comes from the exchange of temporary keys.",
      "interview": "Agreement, authentication, then fast encryption. Say why temporary keys matter for old recordings, and which three checks the client does.",
      "play": {
        "type": "order",
        "prompt": "A new HTTPS connection with TLS 1.3. What happens, in order?",
        "items": [
          "The client sends its temporary public key and the name it wants",
          "The server sends its own temporary public key",
          "Both work out the same secret",
          "The server sends its certificate and a signature",
          "The client checks the chain, the dates and the name",
          "The first request is sent, encrypted"
        ]
      },
      "cards": [
        [
          "What does a certificate prove?",
          "That a public key belongs to certain names, according to an authority you trust."
        ],
        [
          "What does the client check?",
          "The chain, the dates, and the name."
        ],
        [
          "What does rejectUnauthorized: false do?",
          "Turns off all of those checks."
        ]
      ]
    }
  ]
};

export default guide;
