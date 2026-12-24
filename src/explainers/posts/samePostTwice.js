const samePostTwice = {
  slug: 'why-feeds-repeat-posts',
  title: "Why a Feed Shows You the Same Post Twice",
  promise: "The app asked for \"the next ten\". By the time it did, the list had moved. What to ask for instead.",
  category: 'apps',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'PagingLab',
  sections: [
    {
      type: 'what',
      content: "A feed loads a few posts at a time. To get more, the app has to tell the server where it stopped. There are two common ways to say that. One counts how many you have seen, the other names the last one. They behave the same until something is added or removed.",
    },
    {
      type: 'analogy',
      content: {
        simple: "You are reading a stack of letters and stop after the third. If you remember \"I have read three\" and someone puts two new ones on top, you will pick up the second letter again. If you leave a bookmark in the stack, new letters on top make no difference.",
        dev: "Offset is an array index held across a mutation. You would never do that inside one function, but it is easy to miss when the array is in a database and the index is in a URL.",
        interview: "`OFFSET` identifies a position, a cursor identifies a row. Positions change whenever something is inserted or deleted before them. Rows do not.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Seeing something twice is a small annoyance. The other half is worse and nobody notices it: if a post is removed, the counting method skips one, and you never learn that it existed.",
        dev: "It cannot be reproduced on your machine, because your test data stands still. The report will say \"sometimes I see doubles\", and it will be closed as impossible.",
        interview: "It is a small question with a clear right answer, followed by a harder one: what if the list is ranked and the ranking changes while you read?",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The app sends the name of the last post it showed. The server finds that post's place and returns the ones after it. It does not matter how many were added at the top.",
        dev: "```\n-- counts, and drifts\nSELECT … ORDER BY id DESC LIMIT 10 OFFSET 30;\n\n-- marks a place, and does not\nSELECT … WHERE id < 8841 ORDER BY id DESC LIMIT 10;\n```\n\nThe second is also faster on deep pages. With an index the database goes straight to 8841, whereas `OFFSET 30000` reads thirty thousand rows and throws them away.",
        interview: "If you sort by time, two posts can share a timestamp, so the mark has to be a pair: `(created_at, id) < (?, ?)`. Encode it and hand it out as an opaque string, so that clients cannot build their own and you can change what is inside.\n\nFor a ranked feed, order the candidates once, keep that list for the session, and page through it. Otherwise no mark is stable, because the order itself is moving.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, let two new posts arrive and load more. The left list shows posts 11 and 10 again. Start over, delete a post, and load more: now the left list quietly loses one.",
        dev: "Even with a good mark, remove doubles on the client by id. The same post can reach you from the feed, from a live update and from your own \"publish\" button. Keep posts in a map by id and keep the feed as a list of ids.",
        interview: "New posts are a separate request in the other direction: \"anything newer than the first one I have?\" Show a small button that says so. If you push them in at the top, the paragraph someone is reading jumps away.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "This is not a fault in your connection, and refreshing only hides it. The app asked a question whose meaning had changed.",
        dev: "Counting is not always wrong. A shop that shows \"page 3 of 12\" needs it, because people jump to a page and share the link. Use it where the list is slow to change and page numbers matter.",
        interview: "A mark has costs. You cannot jump to page 40, and you cannot easily say how many pages there are. If the product needs both, say so before choosing.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Remember the last thing you showed, not how many things you showed.",
        dev: "Page by a unique, sorted value. Remove doubles by id. Offer new posts, do not insert them.",
        interview: "Rows, not positions. A tie-breaker in the key, an opaque cursor, and a frozen order when the ranking can move.",
      },
    },
    {
      type: 'deeperDive',
      content: "Once the pages load properly, the next trouble is that there are too many rows on screen. [How an endless list stays fast](/explained/long-lists) picks up there. What decides the order in the first place is covered in [who decides what you see first](/explained/feed-ranking).",
      links: [
        { label: "PostgreSQL: LIMIT and OFFSET", url: 'https://www.postgresql.org/docs/current/queries-limit.html' },
        { label: "MDN: Intersection Observer API", url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API' },
      ],
    },
  ],
};

export default samePostTwice;
