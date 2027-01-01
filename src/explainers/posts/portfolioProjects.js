const portfolioProjects = {
  slug: 'why-portfolio-projects-look-like-toys',
  title: "Why Portfolio Projects Look Like Toys",
  promise: "What makes a small project convincing to someone who reads code for a living.",
  category: 'case-studies',
  publishedAt: '2026-06-01',
  featured: true,
  interactiveId: 'PortfolioRubric',
  sections: [
    {
      type: 'what',
      content: "The person looking at your portfolio has seen a hundred to-do lists. They’ll give yours a minute. What makes them stay is a project that solves something real and shows that you thought about it. The checklist below lets you test your own.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "A toy shows that you followed the instructions. A real project shows that you made choices. It works when you open it, it says in one sentence what it’s for, and it doesn’t fall over if you type something silly.",
        dev: "Spend an afternoon on these, in this order. Put it online, since few people will clone it. Start the README with the problem it solves. Handle one failure properly, for example no network. Then write down one decision you made and what you gave up for it.",
        interview: "In an interview the project is a way to talk about judgement. Be ready for \"what would you do differently?\" and have an honest answer. Someone who can name the weak spot of their own work is more convincing than someone who can’t find one.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "\"A to-do app to practise React\" and \"a notes app that works without internet, because I kept losing notes on the train\". Both take a few weeks. You’d open the second one.",
        dev: "The second also leads to real questions: what happens when two devices changed the same note? One hard problem, solved and explained, beats ten features.",
        interview: "Small is fine. A tool that three friends use every week is better evidence than a clone of a famous site that nobody uses.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "More projects don’t help. One finished one beats six that are almost done.",
        dev: "More technology doesn’t help either. Three databases in a small app show that you like tools, not that you can choose one.",
        interview: "Nobody expects it to be perfect. They want to see that you noticed what isn’t.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Solve something you needed solved, and finish it.",
        dev: "Online, explained in a sentence, one hard thing done well.",
        interview: "Choose the project you’d enjoy being asked about.",
      },
    },
  ],
};

export default portfolioProjects;
