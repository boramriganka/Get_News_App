const ragExplained = {
  slug: 'rag-retrieval-augmented-generation',
  title: "RAG: Letting a Model Look Things Up",
  promise: "On its own, a model answers from memory. Retrieval hands it the right page first.",
  category: 'ai',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'RAGDemo',
  sections: [
    {
      type: 'what',
      content: "A language model answers from memory, and it has never seen your company’s documents. Retrieval fixes that in a simple way: find the right page first, put it in front of the model, and ask it to answer from that.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "It’s an exam with the book open. Your question is compared with all your documents, and the closest ones are picked. The model reads those and answers. You can also see which pages it used, so you can check.",
        dev: "Before anybody asks, cut the documents into chunks and turn each into an embedding, a list of numbers in which similar meanings are close together. At question time, embed the question, take the nearest chunks and put them into the prompt:\n\n```\nchunks = nearest(embed(question), k=5)\nanswer = model(f\"Use only this:\\n{chunks}\\n\\n{question}\")\n```",
        interview: "Most of the quality is decided before the model sees anything. Mixing keyword search with embeddings catches exact names and numbers, which embeddings tend to miss. A second model that re-ranks the top results is often the cheapest big improvement. Measure the search by itself: is the right chunk among those you pass on?",
      },
    },
    {
      type: 'example',
      content: {
        simple: "A support bot is asked how to return a lamp. Without the documents it describes how returns usually work. With them it gives your real rule, 30 days with the receipt, and links to it.",
        dev: "When the rule changes, you update one document and index it again. Nothing has to be trained. That’s the main reason to choose this over fine-tuning when the thing that changes is facts.",
        interview: "Expect \"the answers are bad, where do you look?\". First check if the right passage was retrieved. If it wasn’t, work on chunking and search. If it was, work on the prompt or the model. Without this split you’ll be tuning the wrong half.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It makes invented answers rarer, and it doesn’t remove them. If the right page isn’t found, the model may still answer, and sound just as sure.",
        dev: "More chunks aren’t better. Ten passages with one good one among them can give a worse answer than that one alone.",
        interview: "A very large context window doesn’t make retrieval pointless. You’d pay for the whole library with every question, and you still have to decide who may see which document.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Don’t ask it to remember. Hand it the page.",
        dev: "If the answers are poor, suspect the search before you blame the model.",
        interview: "Separate retrieval from generation in the design, and above all in how you measure it.",
      },
    },
    {
      type: 'deeperDive',
      content: "The original paper gave the method its name. Our piece on [fixing retrieval](/explained/fixing-retrieval) goes through what usually breaks.",
      links: [
        { label: 'RAG paper (2020)', url: 'https://arxiv.org/abs/2005.11401' },
        { label: 'RAGAS evaluation framework', url: 'https://docs.ragas.io' },
      ],
    },
  ],
};

export default ragExplained;
