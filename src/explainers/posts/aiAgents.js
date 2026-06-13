const aiAgents = {
  slug: 'ai-agents-and-tools',
  title: 'AI Agents: How They Use Tools',
  promise: 'An AI agent is a language model that can take actions in the world, not just generate text. Here is the loop that makes it work.',
  category: 'ai',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'AgentSteps',
  sections: [
    {
      type: 'what',
      content: 'An AI agent is a language model with access to tools: functions it can call to take actions in the world. Instead of just generating text as its final output, an agent can search the web, run code, read files, send emails, or call APIs. The model decides when and how to use these tools based on what the user asked for.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'A regular chatbot is like a very well-read person locked in a room with no phone. They can answer questions from memory, but they cannot look anything up, check anything in real time, or do anything outside the room. An AI agent is that same person, but now they have a phone with apps: a search engine, a calculator, a calendar, a code runner. They can pick up the phone when they need to, use the right app, and give you a much better answer as a result.',
        dev: 'The agent pattern is: LLM + tools + a loop. The loop: (1) the model receives a prompt describing the task and the available tools, (2) the model outputs either a final answer or a tool call (structured JSON specifying which tool and with what arguments), (3) if it is a tool call, the runtime executes the tool and returns the result to the model, (4) the model continues with the tool result in context, (5) repeat until the model outputs a final answer. The key: the model does the reasoning; the tools do the grounding.',
        interview: 'Agent architectures follow the ReAct pattern (Reasoning + Acting): alternating "Thought" (chain-of-thought reasoning) and "Action" (tool call) steps until a final "Answer" is produced. Modern implementations use structured outputs or function calling to make tool calls machine-parseable. The model is trained (or prompted) to output tool calls in a schema the runtime can execute, receive the result, and continue reasoning. Multi-agent systems compose multiple agents, each with specialized tools, coordinated by an orchestrating agent.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Because language models alone have three major limitations: their knowledge is frozen in time, they cannot do real computation reliably, and they cannot take actions in the world. Tools fix all three. A calculator tool makes arithmetic reliable. A search tool provides current information. A code execution tool lets the model verify its own outputs. An email tool lets it actually do things on your behalf rather than just telling you what to do.',
        dev: 'From a software engineering perspective, the agent pattern converts LLM limitations into tractable engineering problems. Instead of asking the model to reliably do math, give it a calculator. Instead of hoping its training data covers recent events, give it a search tool. The model\'s job becomes orchestration and reasoning, not computation or knowledge retrieval. This decomposition produces more reliable systems because each component can be evaluated and improved independently.',
        interview: 'Agents address the grounding problem in LLMs: the disconnect between linguistic representations and the external world. By providing structured interfaces (tools) that bridge LLM outputs to real-world actions, agents enable closed-loop systems where the model receives feedback from its actions. The core research challenges are: (1) reliable tool call generation (avoiding hallucinated tool arguments), (2) long-horizon planning (multi-step tasks without error accumulation), (3) safe agency (preventing unintended or harmful actions), and (4) efficient orchestration of multiple specialized agents.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'The model gets a description of every tool it has access to, including what each tool does and what inputs it takes. When the model decides it needs a tool, instead of writing an answer, it writes a structured tool call: "I want to call the search tool with query X." The system running the agent executes that search, gets the results, and feeds them back to the model. The model reads the results and either calls another tool or writes the final answer. It is a conversation between the model and the tools it uses.',
        dev: 'Tool definitions are passed to the model as structured schemas (JSON Schema in OpenAI\'s function calling API, similar formats in Claude\'s tool use). The model is trained to generate valid tool calls matching the schema. At inference, when the model outputs a tool call rather than a text token, the runtime pauses generation, executes the tool, appends the result as a "tool result" message, and resumes generation. The full conversation history (user messages, model thoughts, tool calls, tool results) stays in the context window, giving the model access to its full reasoning history.',
        interview: 'Function calling is implemented as a special output format: the model produces a structured JSON object matching the tool schema rather than free text. This is either achieved through fine-tuning on function calling examples or through prompt engineering with a strict output parser. The model must learn to: (1) recognize when a tool call is appropriate, (2) select the correct tool from multiple options, (3) fill arguments correctly from context, (4) interpret tool results and continue reasoning. Reliability of steps 2 and 3 decreases as the number of available tools increases, motivating tool selection mechanisms and RAG-based tool retrieval for large tool sets.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'You ask an agent: "Look at my calendar for next week and draft a summary of my meetings for the team." A raw chatbot cannot do this. An agent with calendar access can: it calls the calendar API, reads your events, then uses that real data to draft the summary. Every fact in the summary came from a real tool call, not from training data. This is why agents feel qualitatively more useful than chatbots for real work.',
        dev: 'Coding agents like Cursor or Claude Code use a set of tools including: read file, write file, run shell command, search codebase, and search the web. When you ask "Fix the bug in auth.js," the agent reads the file, identifies the issue, writes the fix, runs the tests to verify, and reports back. Each action is a tool call. The LLM orchestrates the sequence of calls based on what the previous call returned. The agent pattern is what turns a code suggestion tool into something that can actually complete a task end to end.',
        interview: 'Agent evaluation is more complex than single-turn LLM evaluation. Metrics include: task completion rate, number of tool calls per task (efficiency), error recovery rate, and hallucination rate in tool arguments. Benchmarks like SWE-bench (software engineering), WebArena (web navigation), and GAIA (multi-step reasoning) measure agent performance on realistic multi-step tasks. Key finding: agent performance degrades significantly on tasks requiring many sequential steps due to error accumulation, motivating research into better planning and backtracking mechanisms.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The big confusion is thinking agents are "smarter" or more reliable than regular language models. They are not. The model doing the reasoning is the same model. What changes is that it has access to tools that can ground its outputs in real information and real actions. The agent can still reason incorrectly about when to use a tool, or use the right tool with the wrong arguments, or misinterpret the tool result. Agents are more capable but not more reliable in the sense of being guaranteed to be correct.',
        dev: 'A subtle confusion: agent "memory" is not a first-class feature. The agent\'s memory is its context window. Everything it has done, said, and retrieved is in the conversation history, up to the context limit. Beyond the limit, it loses earlier context. For long-running agents, this means important early information can fall out of context. Managing context (summarization, compression, external memory stores) is a real engineering challenge for production agents, not solved by the basic agent architecture.',
        interview: 'The safety challenges in agentic systems are qualitatively different from single-turn LLMs. Agents can take actions with real-world consequences: send emails, modify files, make API calls. This introduces: (1) irreversibility: some actions cannot be undone, (2) cascading errors: a wrong early action corrupts all subsequent reasoning, (3) prompt injection risk: malicious content in tool results can hijack agent behavior, (4) scope creep: agents may interpret task boundaries more broadly than intended. Mitigation: human-in-the-loop confirmation for irreversible actions, sandboxed execution environments, explicit scope constraints in the system prompt.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'An AI agent is a language model with a phone. It can do things in the world, not just talk about them. The pattern is simple: give the model a set of tools, let it reason about what to do, execute the tool calls it requests, feed the results back, and repeat until it has an answer. This pattern is behind every AI coding assistant, AI research tool, and AI automation system that actually gets things done rather than just describing what could be done.',
        dev: 'The agent pattern is now a standard software architecture pattern, not a research novelty. If you are building AI-powered features that require real-world integration (data retrieval, code execution, API calls, file operations), you are building an agent. The key engineering decision is the tool set: what can the model do, and what should it never do? Design tools with minimal required arguments, return structured results, and fail safely. The model handles the orchestration; your tools handle the execution.',
        interview: 'Agent systems represent the convergence of LLMs with traditional software engineering. The theoretical framing: agents implement a policy in an environment where the state is the conversation history and available tools, and the action space is the set of tool calls and text outputs. This framing maps to reinforcement learning, though most production agents use prompting and fine-tuning rather than RL to achieve reliable behavior. The open problems (multi-step planning reliability, safe agency, efficient long-horizon execution) remain active research areas with significant engineering implications.',
      },
    },
    {
      type: 'deeperDive',
      content: 'The ReAct paper ("ReAct: Synergizing Reasoning and Acting in Language Models") introduced the reasoning+acting pattern. Anthropic\'s tool use documentation describes the Claude-specific implementation. For multi-agent systems, the AutoGen framework from Microsoft Research and CrewAI are well-documented open-source implementations. The SWE-bench benchmark provides the clearest empirical view of current agent capabilities and limitations on real software engineering tasks.',
      links: [
        { label: 'ReAct paper (Yao et al., 2022)', url: 'https://arxiv.org/abs/2210.03629' },
        { label: 'SWE-bench benchmark', url: 'https://www.swebench.com' },
      ],
    },
  ],
};

export default aiAgents;
