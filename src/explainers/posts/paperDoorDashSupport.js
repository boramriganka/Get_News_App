const paperDoorDashSupport = {
  slug: 'paper-doordash-support',
  kind: 'paper',
  title: "DoorDash: A Support Bot That Gets Checked",
  promise: "Every reply passes a quick, cheap test. Only the suspicious ones get an expensive second look.",
  source: "DoorDash, 2024",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Delivery drivers ask for help in the middle of a delivery, often over several messages and in different languages. DoorDash wanted a bot that answers from its help articles. The risk is a confident answer that is not in any article, or one that breaks a policy.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "They surrounded the bot with two kinds of checking. One happens live, before a reply is sent: does it match what the articles say? The other happens afterwards, on a sample: a second model marks conversations and shows the team what to fix.",
        dev: "The conversation is first condensed into one clear problem, then used to find similar past cases and the articles that solved them. The live guardrail has two tiers. A similarity check compares the reply with the articles. If that looks doubtful, a language model reviews whether it is grounded, coherent and within policy.",
        interview: "The two-tier guardrail is a [cascade](/explained/llm-cost-cascades) applied to safety: cheap and always on, expensive and rare. The offline judge started with open questions and was turned into fixed ones once the common failures were known.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["Condense the conversation", "Several messages become one statement of the problem."],
        ["Look it up", "Similar past cases lead to the articles that resolved them."],
        ["Write a reply", "From the articles, the summary and the conversation."],
        ["Check it", "Similarity first, then a model review if needed. Failures are retried or passed to a person."],
        ["Learn from it", "A judge scores a sample on five points, and new problems become permanent tests."],
      ],
    },
    {
      type: 'numbers',
      items: [
        ["90%", "fewer hallucinations, by their account"],
        ["99%", "fewer potentially severe compliance issues, by their account"],
        ["5", "things the judge checks, including whether the right article was found and whether the answer was accurate"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "The big percentages are the company's own, and the post does not explain how they were measured. A 90% cut means something different if you start from 1 in 5 or 1 in 500.",
        dev: "The similarity check catches replies that wander away from the articles. It does not catch an article that is itself out of date, or a reply that quotes the right article for the wrong problem.",
        interview: "Ask for the false alarm rate. A guardrail that blocks too much looks excellent on hallucinations and quietly sends more people to human agents. The two numbers belong together.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Check every answer cheaply, and the odd ones properly.",
        dev: "Summarise before you search. Turn each new failure into a test that runs on every prompt change, as you would with a bug.",
        interview: "Online guardrail and offline judge are different tools with different budgets. Calibrate the judge against people, and let it move from open review to fixed questions as you learn.",
      },
    },
    {
      type: 'deeperDive',
      content: "The post covers the full system, including the dull and valuable part about improving the help articles themselves.",
      links: [
        { label: "Path to high-quality LLM-based Dasher support automation", url: 'https://careersatdoordash.com/blog/large-language-modules-based-dasher-support-automation/' },
      ],
    },
  ],
};

export default paperDoorDashSupport;
