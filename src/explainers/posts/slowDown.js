const slowDown = {
  slug: 'backpressure',
  title: "When a Stream Says Slow Down",
  promise: "Reading is fast, writing is slow, and the difference has to sit somewhere. If nobody listens, it sits in memory.",
  category: 'node',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'BackpressureLab',
  sections: [
    {
      type: 'what',
      content: "Copying data means reading from one place and writing to another. When reading is faster, the surplus piles up in the middle. Backpressure is the signal from the slow side to the fast side: stop for a moment. Node streams send it. Your code has to listen.",
    },
    {
      type: 'analogy',
      content: {
        simple: "One person washes dishes, another dries. If the washer is faster, plates stack up between them. Sooner or later the drier says \"wait\". If the washer does not listen, the stack grows until it falls over. The dishes do not get dry any faster either way.",
        dev: "It is flow control inside your own process. `write()` returns `false` to say that its buffer has reached the mark, and `drain` says you can go on.",
        interview: "A buffer absorbs a difference that comes and goes. It cannot absorb one that stays. If the source is faster on average, any buffer fills, and a bigger one only fills later.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It explains the server that runs well for a week and then dies while somebody downloads a large file over a hotel connection.",
        dev: "One slow client is enough. Your disk reads quickly, their phone does not, and the rest of the file waits in your memory. A few hundred of those and the process is killed.",
        interview: "It is a small version of a large topic. Queues, thread pools and services all face the same choice when the work comes in too fast: slow the sender, drop something, or fall over.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The writer has a mark, like a line on a glass. When the water reaches the line, it says stop. When it has emptied, it says go on. The reader obeys, and the glass never overflows.",
        dev: "Let the library do it:\n\n```\nimport { pipeline } from \"node:stream/promises\";\nawait pipeline(source, gzip, response);\n```\n\n`pipeline` passes the signal through every stage, reports errors from any of them, and closes the rest. By hand, it is `if (!out.write(piece)) await once(out, \"drain\")`, plus the error handling that people forget.",
        interview: "`highWaterMark` is a threshold and not a limit. Nothing stops you from writing past it. The stream accepts it all and keeps returning `false`. For byte streams, the default is 64 KiB in current versions of Node, and in object mode it is 16 objects, however big each one may be.\n\nOver a network, the signal goes further than your process. If you stop reading a socket, its receive buffer fills, TCP tells the other side, and the sender slows down as well.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, a 240 MB file is read at 12 MB a second and written at 3. Keep reading, and at the peak 180 MB is waiting in memory. Wait for the disk, and it is about 1. Both take 80 seconds.",
        dev: "Set reading below writing and the two options become the same. That is the situation on your laptop, and the reason this goes unnoticed until there is a slow client on the other end.",
        interview: "Fan-out is a harder case: one source and a hundred listeners. If you wait for the slowest, everybody is slow. For live data, give each listener a small buffer, and drop old updates or disconnect whoever cannot keep up.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Slowing down does not cost time here. The slow side decides when the copy ends, whatever the fast side does.",
        dev: "`false` does not mean the write failed. The data was accepted. If you send it again, it is in the file twice.",
        interview: "Raising the mark does not fix a leak like this. It delays the first `false`. And `.pipe()` handles the pace, but if one stage fails it does not clean up the others, which is why `pipeline` exists.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "When the slow side says wait, wait. You lose nothing.",
        dev: "Use `pipeline`. If you call `write()` yourself, look at what it returns.",
        interview: "A buffer hides short bursts and postpones long ones. Decide on purpose where the surplus waits, or what gets dropped.",
      },
    },
    {
      type: 'deeperDive',
      content: "The pieces going through the pipe have an awkward property of their own: [they are cut at random places](/explained/text-cut-in-half).",
      links: [
        { label: "Node.js: Backpressuring in streams", url: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams' },
        { label: "Node.js: stream.pipeline", url: 'https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-options' },
      ],
    },
  ],
};

export default slowDown;
