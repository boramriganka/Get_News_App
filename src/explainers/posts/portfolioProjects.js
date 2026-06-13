const portfolioProjects = {
  slug: 'why-portfolio-projects-look-like-toys',
  title: 'Why Most Portfolio Projects Look Like Toys',
  promise: 'The difference between a project that impresses and one that gets skimmed is more specific than you think.',
  category: 'case-studies',
  readingTime: 5,
  publishedAt: '2026-06-01',
  featured: true,
  premium: false,
  interactiveId: 'PortfolioRubric',
  sections: [
    {
      type: 'what',
      content: 'Most portfolio projects look like assignments because they were built like assignments: pick a technology, build the simplest possible demonstration of it, put it on GitHub. The projects that stand out are built like products: they solve a real problem, show technical decision-making, handle edge cases, and are presented with the care that a real product would receive. The rubric above measures the difference.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'A toy project is like a science fair volcano. Everyone who sees it knows exactly what it is, what it does, and why it was made. A bakery uses baking soda and vinegar. There is no mystery and no impact. A product project is like a small business at a school fair: it solves a real problem (people are hungry), it has been thought about (what do people want to buy?), it handles edge cases (what if I run out of change?), and it was presented with care (the table is clean, the menu is readable). The business is more impressive because it required more judgment, not more technical knowledge.',
        dev: 'The signal engineers and hiring managers look for is evidence of judgment: that you understood a real problem, considered trade-offs, handled the non-obvious cases, and wrote code that could survive contact with reality. A TODO app demonstrates none of this. A TODO app with an interesting technical decision (conflict resolution for offline sync, CRDT-based real-time collaboration, a pluggable storage backend), an explanation of why that decision was made, and a README that treats the reader as a developer (not a readme-generator template) demonstrates all of it.',
        interview: 'Portfolio evaluation at senior levels focuses less on technology breadth and more on decision quality. The implicit questions: (1) Did you understand the problem deeply enough to know when to simplify? (2) Did you make a technical decision that was non-obvious and can you defend it? (3) Does the code show awareness of failure modes, edge cases, and production realities? (4) Is the project documented and presented in a way that respects the reader\'s time? These questions scale with seniority. For junior roles, execution quality matters more.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Because portfolio projects are evidence, not resumes. A resume tells you what someone claims to have done. A project shows you how they actually think. A hiring manager who looks at your GitHub wants to know: do they write readable code? Do they handle errors? Do they make sensible decisions? A CRUD app with no error handling, no tests, and a README that says "Run npm install then npm start" answers none of these questions favorably. A project that solved a real problem you had, with documented decisions and handled edge cases, answers all of them.',
        dev: 'The signal-to-noise problem: senior engineers and engineering managers review dozens of portfolios. They have calibrated detectors for "this person did the minimum" and "this person cared about the work." The minimum looks like: a framework demo with tutorial features, no README context, no technical decisions documented, no evidence the developer ever thought about what happens when things go wrong. The "cared about the work" signal looks like: the README answers "why this exists and what it does" in the first sentence, the code is navigable without needing the author to explain it, and at least one part of the project shows non-tutorial problem-solving.',
        interview: 'The portfolio question in an interview is a test of self-awareness, not just technical ability. "Walk me through a project you built" is asking: can you explain what problem you solved, what decisions you made, and what you would do differently? The quality of a project matters less than the quality of your reasoning about it. "I built a TODO app and I would do the real-time sync part differently because..." is a better answer than a description of a sophisticated project without any reflection on the decisions or trade-offs.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'The rubric above rates four areas: (1) Real Problem (does it solve something real, is the purpose clear?), (2) Technical Decisions (are there non-tutorial choices, explained?), (3) Code Quality (is it readable, does it handle errors, is it tested?), (4) Presentation (is there a live demo, a README written for developers?). Score each item 1-3. A total below 40% is a toy project. 40-70% is developing. Above 70% is a project that earns respect at a senior level. Use the rubric on your existing projects to see where to improve.',
        dev: 'The highest-ROI improvements for existing projects: (1) Write a README that answers "what problem does this solve, what is interesting about the technical approach, and how do I run it" in that order. Most READMEs only cover the third. (2) Add error handling for the most common failure mode (network errors for projects with APIs, validation for projects with forms). (3) Deploy a live demo. A GitHub link that requires cloning and running is rarely followed. A live URL takes 10 minutes on Vercel or Netlify and dramatically increases engagement. (4) Document one non-obvious technical decision in a comment or README section.',
        interview: 'The "tell me about a technical challenge you faced" interview question is asking for the same thing as the portfolio rubric: evidence of judgment under constraint. The best answers show: (1) genuine complexity (not a framework tutorial), (2) a decision with trade-offs (not "I used library X because it was popular"), (3) reflection on what you would do differently (showing that you evaluated the outcome, not just shipped), and (4) connection between the technical decision and the user or business impact (showing that you understood why the problem mattered). These are the same qualities that distinguish a toy portfolio project from an impressive one.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'Rate your current portfolio projects with the rubric. Most developers find that their projects score high on "Code Quality" (because they care about their code) and low on "Real Problem" and "Presentation" (because they built it to learn, not to ship). The fix for low "Real Problem" scores: add a section to the README explaining who has this problem and why you built it. The fix for low "Presentation" scores: deploy a demo and add screenshots.',
        dev: 'Two projects that illustrate the difference: (1) "A full-stack todo app built with React, Node, and MongoDB to practice MERN development." Rubric score: 4/36. No real problem, no interesting technical decisions, implied to be tutorial-following. (2) "An offline-first note-taking tool that syncs across devices when connection is restored. Built to solve the frustration of losing notes written on a laptop with spotty wifi. Used CRDTs (Automerge) to resolve conflicts without a server round-trip. Trade-off: bundle size is larger; acceptable because notes is a focused use case." Rubric score: ~28/36. Real problem, interesting decision, documented trade-off.',
        interview: 'The most impressive portfolio projects are ones the developer actually uses. If you built it for yourself, the authenticity shows. You know the edge cases because you hit them. You know the feature gaps because you noticed them. You can speak to the problem with genuine specificity, not with the abstract fluency of someone who built a demo. If your portfolio has no projects you use yourself, consider: what problem do you actually have? Build the solution. Use it. That project will be better than any demo you could construct.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The common confusion: more features equal more impressive. They do not. A project with 30 incomplete features impresses less than a project with 3 complete features, well-documented, with error handling and a live demo. Breadth signals "I wanted to show off every skill." Depth signals "I cared about doing this well." For portfolio projects, depth is more important than breadth. Finish something. Make it work properly. Explain it clearly.',
        dev: 'A developer misconception about technical sophistication: using advanced technology makes a project more impressive. It does not, on its own. Using Kubernetes to deploy a blog that gets 50 visits a month is a red flag, not a green one: it suggests poor judgment about appropriate technology choices. The signal is not the sophistication of the tools used. The signal is the appropriateness of the tool to the problem, combined with evidence that you understood the trade-offs. A project that uses a simple approach and explains why it is the right simple approach shows more judgment than one that uses complex tools without explanation.',
        interview: 'The "I used X for this project" answer in interviews often reveals shallow understanding. Interviewers follow up with "why did you choose X over Y?" and "what was the trade-off?" A developer who chose React because "it\'s popular" is less impressive than one who chose it because "the interactivity requirements made a virtual DOM framework appropriate, and I was already familiar with it." The choice itself matters less than the ability to defend it with reference to the specific problem context.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'A portfolio project that impresses solves a real problem, shows a non-tutorial technical decision with explanation, handles the obvious failure modes, and is presented with a live demo and a README written for developers. These four criteria are achievable in a week of focused work on any existing project. Use the rubric to see exactly where your projects fall short. Then fix the highest-impact issues: usually the README and the live demo.',
        dev: 'The portfolio improvement order of operations: (1) deploy a live demo for every project (highest ROI, takes one hour), (2) write a good README for the project you are most proud of (what problem, what decision, how to run it), (3) add error handling to the most impressive project (shows production-awareness), (4) delete or archive the projects that you are not proud of (a weak project in your portfolio actively hurts your impression; three strong projects beat ten mixed ones). Then build something new that you actually need and use.',
        interview: 'Portfolio review mirrors code review: both involve reading someone else\'s work and forming a judgment about their thinking. The meta-skill is the same: can you tell the difference between code (or a project) that was written by someone who cares about quality, and code written by someone doing the minimum? The ability to tell that difference is itself a signal of seniority. Build projects that would impress the engineer you want to become, not the engineer you are now.',
      },
    },
    {
      type: 'deeperDive',
      content: 'Swyx\'s "Learn in Public" philosophy covers the portfolio-as-documentation approach: building in public, writing about what you learned, and treating your portfolio as a learning journal rather than a credential collection. The "Show Your Work" principle from Austin Kleon\'s book of the same name applies directly: sharing the process (decisions, trade-offs, failures) is more valuable than just sharing the output. Patrick McKenzie\'s writing on side projects as learning investments is the best thinking available on choosing what to build.',
      links: [
        { label: 'Swyx: Learn in Public', url: 'https://www.swyx.io/learn-in-public' },
        { label: 'How to build portfolio projects (Fireship)', url: 'https://fireship.io/lessons/build-portfolio-project/' },
      ],
    },
  ],
};

export default portfolioProjects;
