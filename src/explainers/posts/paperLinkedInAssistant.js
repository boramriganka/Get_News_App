const paperLinkedInAssistant = {
  slug: 'paper-linkedin-assistant',
  kind: 'paper',
  title: "LinkedIn: The Last Few Percent Took Longest",
  promise: "One month to get most of the way. Four more to get past 95%. An honest account of what happens after the demo.",
  source: "LinkedIn, 2024",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "LinkedIn built an assistant that answers questions about jobs and posts, such as whether you would be a good fit for a role. Getting something impressive was quick. Making it dependable was not, and this post is about the gap.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The assistant works in three moves. Decide what kind of question it is and pick a specialist. Fetch the facts it needs from inside LinkedIn. Then write the answer. Small, fast models handle the first part and a larger one does the writing.",
        dev: "Internal APIs were wrapped as skills a model can call, with a description it can read. The model replies in YAML, chosen over JSON because it takes fewer tokens. About one reply in ten came back malformed. Asking again would have cost time and GPU capacity, so they wrote a parser that recognises and repairs the common mistakes.",
        interview: "Routing and retrieval are treated as classification and go to smaller models, generation to a larger one. The parser is the detail to remember: a deterministic fix for a predictable model error, at no extra latency.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["Pick a specialist", "A router decides which agent should handle the question."],
        ["Gather the facts", "The agent calls internal skills and searches for what it needs."],
        ["Write the answer", "A larger model turns the facts into a reply."],
        ["Start showing it early", "The answer is streamed, and slow calls run without blocking one another."],
      ],
    },
    {
      type: 'numbers',
      items: [
        ["1 month", "to reach 80% of the experience they wanted"],
        ["4 more", "months to get past 95%"],
        ["10% to 0.01%", "malformed replies, before and after the repairing parser"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "The percentages of \"the experience\" are a feeling put into numbers. The lesson holds anyway: early progress is a poor guide to when you will finish.",
        dev: "This was early 2024. Several providers can now constrain output to a schema, so you may not need to write that parser. You still need to handle a reply that is well formed and wrong.",
        interview: "Be careful quoting 80 and 95 as measurements. What is useful is the shape of the curve, and the cause: the remaining errors are varied, each fix is small, and some fixes break other things.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Plan for the last part to take longer than the first.",
        dev: "Fix predictable errors in code, not by asking again. Write down what a good answer is before you ask anyone to rate one.",
        interview: "Small models to choose, large ones to write. Repair deterministically. Budget the long tail explicitly, because the demo hides it.",
      },
    },
    {
      type: 'deeperDive',
      content: "It is one of the few posts from a large company that lists what they were still struggling with when they published. The section on evaluation, and how hard it was to get people to rate consistently, is worth your time.",
      links: [
        { label: "Musings on building a Generative AI product", url: 'https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product' },
      ],
    },
  ],
};

export default paperLinkedInAssistant;
