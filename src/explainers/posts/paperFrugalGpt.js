const paperFrugalGpt = {
  slug: 'paper-frugalgpt',
  kind: 'paper',
  title: "FrugalGPT: Asking the Cheap Model First",
  promise: "The paper that gave names to the ways of spending less on language models, and showed how far one of them can go.",
  source: "Stanford, 2023",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Prices for language models can differ by a factor of a hundred, and the expensive one is not always the one that gets your question right. In 2023 most people picked a model and sent everything to it. This paper asked what you could save by choosing per question.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "They describe three ways to save. Send shorter prompts. Reuse or imitate the expensive model's answers. Or ask a cheap model first and move up only if its answer does not look good enough. The third is what they built and tested.",
        dev: "The cascade holds a list of models and a small scoring model that estimates whether an answer is acceptable. The order of models and the thresholds are learned from examples, within a budget you set.",
        interview: "The part people forget is that the scorer is trained on labelled data for the task, and the cascade can mix providers. It gains accuracy as well as saving money, because different models get different questions right.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["Shorter prompts", "Fewer examples in the prompt, or several questions answered together."],
        ["Stand-ins", "A cache for repeated questions, or a small model trained on the large one's answers."],
        ["Cascade", "Cheapest model first. A learned scorer decides whether to accept or move up."],
      ],
    },
    {
      type: 'numbers',
      items: [
        ["98%", "lower cost at best, while matching the best single model, such as GPT-4"],
        ["4%", "higher accuracy than GPT-4 at the same cost"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "\"Up to 98%\" is the best case they found. Yours depends on how many of your questions are easy.",
        dev: "The tests use datasets where answers can be marked right or wrong. For open-ended writing there is no simple scorer, and the scorer is what makes it work. The prices and models are from 2023.",
        interview: "The scorer needs labelled examples that look like your traffic. When the traffic drifts, it goes stale without telling you. Any plan to use this should include how you would notice.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Before you pay for the best, find out how often you need it.",
        dev: "Put the work into the scorer. Try the simpler savings first, since a shorter prompt has no scorer to go wrong.",
        interview: "Name the three families, then point out that cascades work only as well as the acceptance test. That is the piece to train, validate and monitor.",
      },
    },
    {
      type: 'deeperDive',
      content: "The paper is easy to read. To feel the trade-off yourself, [paying less for the same answer](/explained/llm-cost-cascades) has a small simulation with a threshold you can move.",
      links: [
        { label: "FrugalGPT (Chen, Zaharia and Zou)", url: 'https://arxiv.org/abs/2305.05176' },
      ],
    },
  ],
};

export default paperFrugalGpt;
