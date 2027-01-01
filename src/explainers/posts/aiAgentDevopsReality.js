const aiAgentDevopsReality = {
  slug: 'ai-agent-devops-reality',
  title: "AI Can Write the Code. Can It Run It?",
  promise: "Fixing a function is the easy half of software. What happens when agents have to build, configure and watch a real system.",
  category: 'ai',
  publishedAt: '2026-06-17',
  featured: true,
  sections: [
    {
      type: 'what',
      content: "AI agents are good at changing code. Getting that code built, configured and running is a different skill, and they’re much worse at it. Researchers tested this with a benchmark called DevOps-Gym, and the ways agents fail are worth knowing if you work with them.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Writing code is like writing a recipe. Running software is like running the kitchen: ovens, deliveries, and something that smells of burning. Agents have read millions of recipes. They’ve seen very few kitchens, because what people do there is hardly ever written down.",
        dev: "Three patterns stand out. Builds in strict, compiled languages go worse than small fixes in Python. Agents look at a running system once, as if it were a file, when the problem only shows over time. And they react to the last line of an error instead of asking how the build tool got there.",
        interview: "The common cause is missing feedback and missing data. A failing unit test says what’s wrong at once. A memory leak needs twenty minutes of watching. Training data has plenty of code and few recordings of somebody finding such a leak. Larger models help, and they don’t remove this gap.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "A server slowly runs out of memory. An agent checks, sees 40 percent in use and says all is well. A person checks again ten minutes later, sees 55, and knows that something is wrong.",
        dev: "Give the agent a script that records memory every minute and prints the trend. Now the problem fits in one piece of text, which is the form it’s good at.",
        interview: "If you’re asked how to bring agents into operations, start where mistakes are cheap: reading logs, suggesting a cause, drafting a fix for a person to approve. Widen it when you have numbers to show that it works.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A good demo shows that it can work once. Running a system means that it has to work every time.",
        dev: "A better prompt rarely fixes this. A better tool often does, one that turns \"watch this\" into \"read this\".",
        interview: "Scores on code benchmarks don’t carry over to operations. Ask what a benchmark lets the agent see and do before you quote its number.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Let it write. Keep a person at the controls.",
        dev: "Turn moving things into text before you hand them over.",
        interview: "The gap is about feedback and experience, and only partly about intelligence.",
      },
    },
  ],
};

export default aiAgentDevopsReality;
