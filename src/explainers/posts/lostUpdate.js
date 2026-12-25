const lostUpdate = {
  slug: 'lost-updates',
  title: "How One Thread Still Loses an Update",
  promise: "JavaScript never runs two lines at once. Two people can still buy the same seat, and the gap is one await wide.",
  category: 'node',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'LastSeatLab',
  sections: [
    {
      type: 'what',
      content: "Many bugs with shared data come from two threads running at the same time. JavaScript has one thread, so it is tempting to think they cannot happen. But whenever code waits, other code runs. If you read a number, wait, and then save a new one, somebody else may have changed it in between.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Two people share a bank account and a notebook. Both look: there is ₹500. Each spends 300 and writes down 200. Nobody lied, nobody wrote at the same moment, and 600 is gone from an account that had 500.",
        dev: "Between the read and the write you hold an opinion about the past. Every `await` in there is a chance for it to become wrong.",
        interview: "This is the lost update from database textbooks: read, compute, write, with nothing connecting the write to the value it was based on. One thread rules out a data race. It does not rule out a race.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It sells the same seat twice, uses a voucher twice, or loses a like. Each time it looks like a one-off.",
        dev: "Tests send one request at a time and always pass. The bug needs two requests within a few milliseconds, so it waits for your busiest day.",
        interview: "It tells whether someone can say what has to stay true, here \"never more tickets than seats\", and then find the place that enforces it. Often there is none.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Make looking and taking a single step. Instead of asking \"how many are left?\" and then deciding, say \"take one, if there is one\", and look at whether it worked.",
        dev: "```\n// two steps, with a gap\nconst { seats } = await db.get(id);\nif (seats > 0) await db.set(id, seats - 1);\n\n// one step\nUPDATE shows SET seats = seats - 1\nWHERE id = $1 AND seats > 0;\n```\n\nIf the second one changes no rows, the show is sold out. The database runs the check and the change together.",
        interview: "Other ways to close the gap: lock the row while you decide (`SELECT … FOR UPDATE`), or store a version and write only if it has not changed, then retry. Locks suit rows that are fought over. Versions suit rows that rarely are.\n\nA lock inside the Node process works for one process. With two copies of the server, each has its own, and you are back at the start. The rule belongs where the data is.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo you decide who goes next. Let Asha look, let Ravi look, then let both buy. Two tickets, one seat. Now make it a single step and try every order you like.",
        dev: "You can see it without a database:\n\n```\nlet n = 0;\nconst add = async () => { const x = n; await null; n = x + 1; };\nawait Promise.all([add(), add()]);\nn; // 1\n```\n\nThe `await` waits for nothing at all, and that is enough.",
        interview: "A good follow-up is what happens after a retry. The single step stops two buyers from sharing a seat. It does not stop one buyer from taking two seats when the reply was lost. For that you need [a key on the order](/explained/pressing-buy-twice).",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The computer did not do two things at the same instant. It did them in turns, and the turns were in an unlucky order.",
        dev: "`Promise.all` does not limit anything. The work has already started by the time you pass it in. And a queue that allows four at a time still lets four overlap.",
        interview: "Code with no `await` in the middle is safe within one process. `n = n + 1` cannot be interrupted. That is a real guarantee, and people lose it by making a function `async` later on without looking for what depended on it.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Do not look first and act later. Do both in one step.",
        dev: "Search for a read, then an `await`, then a write that depends on the read. Turn it into one conditional update.",
        interview: "Name what must always be true, and enforce it where the data lives. One thread gives you turns, not transactions.",
      },
    },
    {
      type: 'deeperDive',
      content: "Why `await` hands over control, and what runs meanwhile, is in [what promises and await do](/explained/promises-and-async-await).",
      links: [
        { label: "PostgreSQL: Transaction isolation", url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
        { label: "PostgreSQL: Explicit locking", url: 'https://www.postgresql.org/docs/current/explicit-locking.html' },
      ],
    },
  ],
};

export default lostUpdate;
