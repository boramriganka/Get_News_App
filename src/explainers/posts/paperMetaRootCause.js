const paperMetaRootCause = {
  slug: 'paper-meta-root-cause',
  kind: 'paper',
  title: "Meta: Finding the Change That Broke the Site",
  promise: "Thousands of recent code changes, one culprit. Simple rules did most of the narrowing, and a small tuned model did the rest.",
  source: "Meta, 2024",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'ElectionLab',
  sections: [
    {
      type: 'what',
      content: "When something breaks in a large shared codebase, the cause is often a recent change, and there are thousands of recent changes. The people responding start with very little information and have to work out where to look. Meta wanted to hand them a short list at the moment an investigation opens.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "They did it in two steps. First, plain rules threw out most of the changes: who owns the code, and which parts of the system run together. That left a few hundred. Then a small language model, trained on past incidents, picked the most likely five.",
        dev: "The retriever uses code ownership and the runtime graph of the affected systems. The ranker is Llama 2 7B, trained further on internal material and then on examples from past investigations where the cause was known. A few hundred changes do not fit in one prompt, so it ranks them in heats.",
        interview: "Two choices are worth noticing. Retrieval is heuristic, not learned, which keeps it explainable. And ranking is set up as an election over small groups, which gets around the context limit and lets heats run in parallel.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["An investigation opens", "Only what is known at that moment may be used, in testing as well as in real use."],
        ["Rules narrow the field", "Ownership and the runtime code graph cut thousands of changes to a few hundred."],
        ["The model holds heats", "Each prompt sees at most 20 changes and returns five. Winners meet in the next round."],
        ["Five suggestions", "The responder gets a short list, with a way to see why each one is on it."],
      ],
    },
    {
      type: 'visual',
    },
    {
      type: 'numbers',
      items: [
        ["42%", "of investigations in their web monorepo had the real cause among the top five, in backtests"],
        ["7B", "parameters in the ranking model, small by today's standards"],
        ["20 to 5", "changes in and out of each prompt"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "42% means the list was wrong more often than it was right. It is still useful, because the alternative was starting from thousands. But treat it as a hint.",
        dev: "The figure is a backtest on one codebase, measured when the investigation was created. It says nothing about how much faster people fixed things. And it depends on years of labelled incidents that most teams do not have.",
        interview: "Ask what the baseline was. How often would the most recent change by the owning team have been in the top five? The post does not make that easy to judge. Also, a cause the rules discard can never be recovered by the model.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Use simple rules to make the problem small before you bring in a model.",
        dev: "Rank in heats when the candidates do not fit in one prompt. Test on old cases using only what was known then. Show nothing when confidence is low.",
        interview: "Cheap retrieval first, expensive ranking second, replayed evaluation, and a willingness to stay silent. The same shape works for search, support tickets and security alerts.",
      },
    },
    {
      type: 'deeperDive',
      content: "The post is short and readable, and it spends real space on the risks of misleading people. The idea is developed further in [an alarm that only rings when it should](/explained/ai-on-call).",
      links: [
        { label: "Leveraging AI for efficient incident response", url: 'https://engineering.fb.com/2024/06/24/data-infrastructure/leveraging-ai-for-efficient-incident-response/' },
      ],
    },
  ],
};

export default paperMetaRootCause;
