const aiAgents = {
  slug: 'ai-agents-and-tools',
  title: "How AI Agents Use Tools",
  promise: "A model in a loop: decide, call a tool, read the result, decide again.",
  category: 'ai',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'AgentSteps',
  sections: [
    {
      type: 'what',
      content: "A chatbot can only talk. An agent can do things: look up the weather, run code, change a file. It’s still the same kind of model. What’s new is that it’s allowed to ask a program to act, and then reads what came back.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "You ask something. The model says \"I need the weather tool, for Tokyo\". A normal program runs that and returns the result. The model reads it and either asks for another tool or answers you. The model never touches anything itself. It only asks.",
        dev: "It’s a loop you could write in an afternoon:\n\n```\nwhile True:\n    reply = model(messages, tools)\n    if not reply.tool_call: return reply.text\n    result = run(reply.tool_call)\n    messages += [reply, result]\n```\n\nThe tools are described with a name, a sentence and the expected inputs. The model chooses mostly by that sentence, so write it with care.",
        interview: "The hard parts are around the loop: how many steps are allowed, what happens when a tool fails, what goes into the context as it fills up, and which actions need a person to say yes. Errors add up as well. With 95 percent success per step, twenty steps in a row work about 36 percent of the time.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "\"What’s on my calendar next week?\" A chatbot can only guess. An agent with access to your calendar reads it first, and then answers from what’s really there.",
        dev: "A coding agent reads a file, makes a change, runs the tests, reads the failure and tries again. The tests are what makes it work. An agent that can check its own result does far better than one that can’t.",
        interview: "Good answers name a limit. Read-only tools can run freely. Anything that can’t be undone, such as paying, deleting or sending, waits for approval. And text that a tool returns is treated as data, never as an instruction.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It isn’t smarter than the chatbot. It can look things up, and it can also do the wrong thing faster.",
        dev: "It has no memory beyond the messages you send along. In long tasks the beginning falls out of view, so write down what matters in a file or a summary.",
        interview: "Several agents aren’t automatically better than one. They cost more and misunderstand each other. Split the work when its parts are truly independent.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "A model in a loop, with a few things it’s allowed to ask for.",
        dev: "Few tools, clear descriptions, and a way to check the result.",
        interview: "Talk about limits, failures and approval. Anybody can draw the loop.",
      },
    },
    {
      type: 'deeperDive',
      content: "What can go wrong, and how to contain it, is in [keeping an agent safe](/explained/agent-safety).",
      links: [
        { label: "Building effective agents (Anthropic)", url: "https://www.anthropic.com/engineering/building-effective-agents" },
      ],
    },
  ],
};

export default aiAgents;
