const paperAnthropicResearch = {
  slug: 'paper-multi-agent-research',
  kind: 'paper',
  title: "Anthropic: Many Researchers, One Editor",
  promise: "One agent plans and several search at once. It worked much better, and used about fifteen times the tokens of a chat.",
  source: "Anthropic, 2025",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Some questions need many searches in different directions, and you do not know the directions in advance. A single agent has to do them one after another, with everything it finds piling up in one context. Anthropic's Research feature splits the work among several.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "A lead agent reads the question, makes a plan and hands parts of it to helpers. Each helper searches on its own and reports back what it found. The lead decides whether that is enough. At the end, a separate agent goes through and attaches a source to each claim.",
        dev: "Each subagent has its own context window, so together they can read far more than one could. The lead's instructions to each have to be specific: a goal, an output format, which tools to use, and where to stop. Vague ones led to several agents doing the same search.",
        interview: "The pattern is orchestrator and workers. The gain comes from breadth: parallel exploration with separate contexts, compressed before it returns. In their browsing evaluation, token use alone explained 80% of the variation in performance, which suggests much of the benefit is being able to spend more.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["Plan", "The lead agent works out an approach and saves it, in case its context fills up."],
        ["Send out helpers", "Usually three to five at once, each with a clear and separate task."],
        ["Search in parallel", "Every helper uses several tools and returns a short summary."],
        ["Decide if it is enough", "The lead combines the results and may send out more."],
        ["Add the sources", "A citation agent matches claims to where they came from."],
      ],
    },
    {
      type: 'numbers',
      items: [
        ["90.2%", "better than a single agent on their internal research evaluation"],
        ["15x", "the tokens of a normal chat. A single agent uses about 4x"],
        ["1, 2 to 4, 10+", "agents for a simple fact, a comparison, and complex research"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "Fifteen times the tokens is a lot to pay for an answer. They say so themselves: it makes sense when the answer is worth a great deal.",
        dev: "The 90.2% compares Opus 4 leading Sonnet 4 helpers with Opus 4 alone, on their own test. They also say it suits coding less well, since fewer parts of that work can be done independently.",
        interview: "Separate two claims. More agents help, and more tokens help. If tokens explain most of the variation, ask how a single agent would do with the same budget. The post does not settle that.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Match the effort to the question. Most questions need one agent and a few searches.",
        dev: "Give each helper a goal, a format and a boundary. Start testing with about twenty real questions. Early changes have large effects, so you do not need hundreds to see them.",
        interview: "Use it when the work is broad, parallel and valuable. Save the plan outside the context, resume after errors instead of restarting, and judge the result, not the exact path taken.",
      },
    },
    {
      type: 'deeperDive',
      content: "The post is also a good guide to writing prompts for agents, with the effort rules they give the lead spelled out. For the single-agent loop underneath, see [how AI agents use tools](/explained/ai-agents-and-tools).",
      links: [
        { label: "How we built our multi-agent research system", url: 'https://www.anthropic.com/engineering/multi-agent-research-system' },
      ],
    },
  ],
};

export default paperAnthropicResearch;
