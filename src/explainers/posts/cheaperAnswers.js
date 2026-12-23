const cheaperAnswers = {
  slug: 'llm-cost-cascades',
  title: "Paying Less for the Same Answer",
  promise: "Most questions do not need your best model. Sending the easy ones somewhere cheaper works, as long as the cheap model knows when it is out of its depth.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'CascadeLab',
  sections: [
    {
      type: 'what',
      content: "Large models can cost twenty times as much as small ones, and many questions are easy. A cascade asks the small model first and moves to the large one only when the small one is unsure. Put a cache in front for questions you have already answered, and the bill can fall a long way with little change in quality.",
    },
    {
      type: 'analogy',
      content: {
        simple: "At a clinic, repeat questions are answered by a sign on the wall. Most patients see a general doctor. The few who need it are sent to a specialist. It works because the general doctor is honest about what they do not know. An overconfident one is dangerous, and a nervous one sends everybody upstairs.",
        dev: "It is a tiered cache with a fuzzy hit condition. A normal cache knows whether it has the answer. Here the first tier returns something every time, and you have to estimate whether it is right.",
        interview: "Name three families of saving: send less, reuse answers, and use a cheaper model where you can. Then go deep on the third, because that is where the design decisions are.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It can be the difference between a feature you can afford to give everyone and one that stays a demo.",
        dev: "The saving is easy to estimate before you build. If a small model costs 1 and a large one 20, 20% of questions hit the cache and 70% of the rest are handled by the small model, the average is 5.6. That is 72% less.",
        interview: "It forces you to define \"same quality\" and measure it. A cascade without an evaluation set is a way of making the product worse without noticing.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "A question comes in. If you have answered it before, reuse that. If not, ask the small model, and ask how sure it is. Sure enough? Done. Not sure? Ask the large one.",
        dev: "The arithmetic:\n\n```\ncost = (1 - hits) * (small + escalated * large)\n     = 0.8 * (1 + 0.3 * 20) = 5.6\n```\n\nThe hard part is `escalated`: how to tell that an answer is not good enough. Options, from cheap to costly: token probabilities, a small trained classifier, or asking twice and checking that the answers agree. Choose the threshold on your evaluation set, not by feel.",
        interview: "A cascade judges the answer, a router judges the question. Routers predict difficulty and pick one model, so hard questions are not paid for twice in time. But they decide without seeing any answer. You can combine them: route what is clearly hard, cascade the rest.\n\nBe careful with caches that match on meaning. \"Cancel my order\" and \"do not cancel my order\" sit very close together as vectors.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, at zero the small model answers everything for a cost of 1, and gets under two thirds right. The large model gets 94%. Slide right until the small-first setup reaches about the same. The cost is then 14 or 15 against 20, before any caching.",
        dev: "Keep sliding. Past about 0.75 quality has stopped improving and the cost keeps climbing, because every escalated question pays for both models. At 1 you pay 21, more than using the large model for everything. The useful range is narrow, and only measurement finds it.",
        interview: "The demo's saving is modest on purpose. Its small model is weak and only half-honest about being unsure. Improve that signal and the whole curve moves. So the scorer deserves more attention than the choice of models.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Cheaper does not have to mean worse. For easy questions, the small model's answer is often the same answer.",
        dev: "Look at the other levers first, because they are simpler: a shorter prompt, a cap on the length of the reply, prompt caching for the fixed part, batch pricing for anything that can wait. Output tokens usually cost several times as much as input.",
        interview: "Cost per call is the wrong unit. A cheap answer that makes someone ask again costs twice, plus their patience. Use cost per question resolved.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Start small, and ask for help when unsure. Being right about when to ask is the whole game.",
        dev: "Trim the prompt, cache what is safe to cache, then cascade. Tune the threshold on real questions and check it again when either model changes.",
        interview: "Cost is hits, escalation rate and price ratio. Quality is the confident mistakes of the small model. Show both on one chart and pick a point.",
      },
    },
    {
      type: 'deeperDive',
      content: "The idea was laid out clearly in [FrugalGPT](/explained/paper-frugalgpt), which has its own page here. RouteLLM is a good follow-up on the routing side.",
      links: [
        { label: "FrugalGPT", url: 'https://arxiv.org/abs/2305.05176' },
        { label: "RouteLLM", url: 'https://arxiv.org/abs/2406.18665' },
      ],
    },
  ],
};

export default cheaperAnswers;
