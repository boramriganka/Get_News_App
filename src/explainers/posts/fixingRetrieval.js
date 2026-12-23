const fixingRetrieval = {
  slug: 'fixing-retrieval',
  title: "When Your Search Finds the Wrong Page",
  promise: "Most bad answers from a document assistant are not the model's fault. It was handed the wrong page. How to tell, and what to try first.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'RetrieverLab',
  sections: [
    {
      type: 'what',
      content: "An assistant that answers from your documents does two jobs: it finds a few passages, then it writes an answer from them. When the answer is wrong, the first job is usually to blame. This piece is about that one. For how the whole thing fits together, start with [letting a model look things up](/explained/rag-retrieval-augmented-generation).",
    },
    {
      type: 'analogy',
      content: {
        simple: "Someone has cut your handbook into index cards. One card says \"After that it is 50 percent.\" After what? Fifty percent of what? The librarian cannot tell, so the card stays in the drawer, and you get a different one that happens to mention 30 days.",
        dev: "It is a search engine bug that looks like a language model bug. You would not fix a broken SQL query by rewording the text on the page. Yet people rewrite the prompt for a week before looking at what was retrieved.",
        interview: "Split the system in two and give each half its own number. Retrieval: was the right passage in the top k? Generation: given the right passage, was the answer faithful to it? Until you have both, you cannot say what is broken.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "A model given the wrong page will still answer, politely and with confidence. You will not notice from the tone.",
        dev: "No prompt can recover a passage that was never fetched. If the right one is not in the top 20, everything after that step is wasted effort.",
        interview: "It is also the cheapest part to improve. Changing how text is split or indexed costs an afternoon of re-indexing. Changing the model costs far more and often does not help.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Four things usually help. Cut pages where the topic changes, not every so many words. Tell each piece where it came from. Search by exact words as well as by meaning. And have a second, more careful reader sort the best few.",
        dev: "In the order I would try them:\n\n(1) Split on headings and keep tables whole. (2) Put a line of context on every chunk before indexing: the title, or a sentence saying what it is about. (3) Run keyword search next to vector search and merge the two lists by rank, because product codes and names get lost in vectors. (4) Fetch 50 candidates and let a reranker, which reads the question and passage together, choose five.",
        interview: "Merging by rank is one line, and it avoids comparing scores that are not on the same scale:\n\n```\nscore(doc) = sum(1 / (60 + rank_in_list))\n```\n\nA bi-encoder turns question and passage into vectors separately, so passages can be indexed in advance. A cross-encoder reads both together, which is more accurate and far too slow for the whole collection. That is why it comes second.\n\nAt scale, the index is a trade too. HNSW has good recall and a large memory bill. IVF with product quantization fits billions of vectors and gives up some recall.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, the refund question finds a line about download links, because both mention 30 days. Add the page title to every piece and the right line comes first. Nothing about the search itself changed.",
        dev: "Anthropic measured the grown-up version, where a model writes a short note for each chunk. Failed retrievals in the top 20 went from 5.7% to 3.7% with the notes on the vectors, to 2.9% with keyword search as well, and to 1.9% with a reranker on top. Those are their document sets. Yours will differ.",
        interview: "\"Retrieval keeps returning weak documents. What do you do?\" Do not start with a fix. Take 50 failures and label the reason: not in the index, split badly, ranked fifteenth, question too vague, or out of date. Each has a different cure, and the counts tell you which one to build first.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A model that can read a very long document still needs help finding the right part. Reading everything every time is slow and expensive, and details in the middle get missed.",
        dev: "Vector search is not an upgrade over keyword search. They fail in different places. Ask for \"error E-1042\" and plain keywords win.",
        interview: "Turning up the number of passages hides the problem. Recall improves, but the model now has to pick the right passage out of twenty, and you pay for all of them on every question. Track the quality of the answer as you raise it.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Before you blame the writer, check what it was given to read.",
        dev: "Collect a hundred real questions with the passage that answers each. Measure how often that passage is in the top five. Then change one thing at a time.",
        interview: "Two halves, two metrics. Context on chunks, two kinds of search, then a reranker. And a labelled sample of failures before any of it.",
      },
    },
    {
      type: 'deeperDive',
      content: "Anthropic's post has the numbers above and a recipe you can copy. Read it for the method: they report each step separately, which is what makes the result believable.",
      links: [
        { label: "Anthropic: Contextual Retrieval", url: 'https://www.anthropic.com/engineering/contextual-retrieval' },
        { label: "HNSW paper (Malkov and Yashunin)", url: 'https://arxiv.org/abs/1603.09320' },
        { label: "Lost in the Middle: how language models use long contexts", url: 'https://arxiv.org/abs/2307.03172' },
      ],
    },
  ],
};

export default fixingRetrieval;
