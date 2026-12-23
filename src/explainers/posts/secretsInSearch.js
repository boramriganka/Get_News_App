const secretsInSearch = {
  slug: 'private-document-search',
  title: "An Assistant That Keeps Secrets",
  promise: "Point an assistant at the company's files and it will answer anyone, about anything it can read. Where to put the check, and why hiding the link is not enough.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'LeakLab',
  sections: [
    {
      type: 'what',
      content: "A company assistant can usually read more than any one person asking it. If it finds a document you are not allowed to open and uses it in the answer, that is a leak, even when no link is shown. The rule is simple to state: the model must never be given text that the person asking could not open themselves.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A librarian has keys to every room. You have keys to two. A careful librarian checks your keys before fetching books. A careless one reads everything, then tries not to mention the locked rooms while answering. Sooner or later something slips out.",
        dev: "Treat the model as a function that may print any of its input. You would not pass another user's rows into a template and hope the template does not show them. Same here: filter first, then build the prompt.",
        interview: "Lead with the invariant, then the mechanism. The invariant: every passage in the prompt is readable by the caller. Then discuss where in the pipeline you can enforce that, and what each place costs.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Search used to protect badly shared files by being bad. Nobody stumbled on the salary sheet. An assistant finds it in a second.",
        dev: "It decides your index design. Each chunk has to carry its access list, permissions have to stay in sync with the source, and caches have to know who they were filled for. Adding that later means indexing everything again.",
        interview: "This is the part that separates a demo from something a company can use. The model is rarely the reason such a project stalls. Permissions are.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Every piece of text is stored together with the list of people who may read it. When you ask, the search looks only at pieces with your name on the list. What it never sees, it cannot repeat.",
        dev: "There are three places to check, and one is a trap:\n\n(1) After the answer: hide sources the person cannot open. Too late, since the model has already read them. (2) After the search: drop forbidden passages from the results. Safe, but if the best five were all forbidden you are left with nothing. (3) Inside the search: apply the filter while looking for neighbours. Safe and complete, and it needs an index that supports it.",
        interview: "Permissions name groups, not people, so expand the caller's groups at query time from the identity provider and cache that briefly. Treat the delay in syncing permissions as a security property: when access is revoked, the passage should vanish from search in minutes, along with cached answers and logs that contain it.\n\nCaches are the usual hole. A cached answer belongs to the set of permissions it was made with. Put that in the key.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, Asha asks about salary bands. Hide the source after the answer and she still learns the number. Check inside the search and she gets the page about levels, which is the most helpful thing she is allowed to read.",
        dev: "A size check, so the design is grounded. Two million documents at about 50 chunks each is 100 million vectors. At 1,024 dimensions and 4 bytes each, that is 410 GB. Stored as single bytes it is about 100. Now the access list has to live next to every one of those and be updated when a folder is shared.",
        interview: "Test it the way it fails. Take the evaluation questions and run them as several different people. The number to watch is how many answers used a document the asker cannot open. The target is zero, and one failure should block a release.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Telling the model \"do not reveal confidential information\" is a request, not a lock. It has already read the secret, and someone will find the wording that gets it out.",
        dev: "Do not embed the permission check in the vector or the prompt. It is plain metadata and a plain filter. It should be boring, and testable without a model.",
        interview: "Permissions protect reading. They do nothing about writing. Anyone who can edit a wiki page can plant instructions in it, and your assistant will retrieve them for someone with more access. That is prompt injection, covered in [letting an agent act safely](/explained/agent-safety).",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "What the model never reads, it cannot tell. So decide what it may read before it starts writing.",
        dev: "Store the access list with every chunk, filter inside the search, and key your caches by permission.",
        interview: "Every passage in the prompt must be readable by the caller. Enforce it before generation, keep it in sync, and test it as different users.",
      },
    },
    {
      type: 'deeperDive',
      content: "There is no single good paper on this, because it is mostly careful engineering. Your vector database's documentation on filtered search is the best next read: look for whether the filter runs during the search or after it. OWASP's list covers the wider set of risks.",
      links: [
        { label: "OWASP: Top 10 for LLM applications", url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/' },
        { label: "pgvector: filtering", url: 'https://github.com/pgvector/pgvector#filtering' },
      ],
    },
  ],
};

export default secretsInSearch;
