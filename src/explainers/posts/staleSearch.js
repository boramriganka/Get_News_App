const staleSearch = {
  slug: 'search-results-out-of-order',
  title: "When Search Shows Results for the Wrong Word",
  promise: "You typed \"tea\" and got tennis. Nothing crashed. The answer to an older question came in last.",
  category: 'react',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'SearchRaceLab',
  sections: [
    {
      type: 'what',
      content: "A search box that looks things up as you type sends several requests, one after another. They do not have to come back in that order. If the page shows whatever arrives, a slow answer to an old question can replace the right one. This is called a race condition.",
    },
    {
      type: 'analogy',
      content: {
        simple: "You text a friend \"what time does it start?\" and then \"never mind, where is it?\". One reply arrives: \"seven\". Then another: \"the library\". Fine. The other way round you would be left staring at \"seven\", thinking it was an address.",
        dev: "Each request is a message with no return address. The callback sets state without asking whether anyone still wants that answer.",
        interview: "It is a missing check for whether a response is still relevant. The response is correct for its request and wrong for the current state.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "The page is confidently wrong. There is no error, and the results look perfectly normal. People just decide that your search is bad.",
        dev: "You will not see it locally, where every answer takes four milliseconds. It appears on trains.",
        interview: "It is a favourite because the code looks finished. The fix is short, and explaining why it works shows that you understand effects, cleanup and closures together.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Before showing an answer, the page checks whether it belongs to the word that is in the box now. If not, it is dropped.",
        dev: "In an effect, the cleanup runs before the next one starts, so it is the right place to mark the old one as unwanted:\n\n```\nuseEffect(() => {\n  const c = new AbortController();\n  fetch(\"/search?q=\" + encodeURIComponent(q), { signal: c.signal })\n    .then((r) => r.json())\n    .then(setResults)\n    .catch((e) => { if (e.name !== \"AbortError\") setError(e); });\n  return () => c.abort();\n}, [q]);\n```",
        interview: "Two separate things are going on. Correctness: an old answer must not reach the screen. A flag captured by the closure is enough. Economy: an old request should stop using a connection. That needs `abort()`.\n\nAborting also rejects a body that is still being read, so it covers both in this code. If something between you and `fetch` ignores the signal, such as a cache or a wrapper, keep the flag as well.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, the answer for \"te\" takes 1,200 ms and the one for \"tea\" 300. The old one lands last and wins. Drag the first below 500 ms and everything looks fine, which is how this gets released.",
        dev: "Waiting for a pause in typing, often called debouncing, sends fewer requests. It does not fix the order. Two requests sent 300 ms apart can still come back the wrong way round.",
        interview: "A data library such as TanStack Query keys each result by its query, so an answer to \"te\" is filed under \"te\" and never shown for \"tea\". That is a third approach: do not discard, store it in the right place.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It is not that the server sent the wrong thing. It answered the question it was asked. The page forgot which question that was.",
        dev: "`await` does not protect you. It makes one function wait for its own request. It says nothing about the other function that started a moment later. [What promises and await do](/explained/promises-and-async-await) goes through this.",
        interview: "Cancelling a request does not undo it. The server may already have done the work. That is fine for a search and dangerous for a payment, where you want [a key on the request](/explained/pressing-buy-twice).",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Before you show an answer, check that somebody is still asking that question.",
        dev: "Every effect that fetches needs a cleanup. Abort, and ignore the abort error.",
        interview: "Responses can arrive in any order. Tie each one to what asked for it, by a flag, a signal or a cache key.",
      },
    },
    {
      type: 'deeperDive',
      content: "The reason the old callback still knows about \"te\" is a closure. [Why functions remember](/explained/closures-and-scope) shows how that works.",
      links: [
        { label: "React: Fetching data with effects", url: 'https://react.dev/reference/react/useEffect#fetching-data-with-effects' },
        { label: "MDN: AbortController", url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' },
      ],
    },
  ],
};

export default staleSearch;
