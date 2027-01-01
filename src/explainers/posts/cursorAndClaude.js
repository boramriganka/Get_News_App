const cursorAndClaude = {
  slug: 'cursor-and-claude-for-developers',
  title: "Where Cursor and Claude Help",
  promise: "They are good at boilerplate, unfamiliar code and refactoring. Deciding what to build is still your job.",
  category: 'tools',
  publishedAt: '2026-06-01',
  featured: true,
  interactiveId: 'AIDevWorkflow',
  sections: [
    {
      type: 'what',
      content: "AI coding tools can write a form, explain an old function or find a bug while you drink your coffee. They can also produce something that looks right and isn’t. Getting value from them depends on knowing which jobs to hand over.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Treat it like a very fast new colleague. It knows a lot in general and nothing about your project. If you explain what you want and show it an example, you get something useful. \"Make it better\" gets you a surprise.",
        dev: "A good request has four parts: the goal, the files that matter, an example of how you do it here, and how to check the result. \"Add a phone field to `Signup.js`, validate it like the email field, and make the tests pass\" beats a paragraph of description.",
        interview: "Tools that can run tests work differently from tools that only write text, because they can notice their own mistakes. Giving them a fast check, such as one test file or a type check, usually improves results more than a longer prompt.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Ask it to explain a confusing piece of code. That’s the safest way to start: nothing gets changed, and you’ll know quickly whether the explanation makes sense.",
        dev: "Renaming a concept in forty files, writing tests for existing code, turning one format into another: dull work that’s easy to check. Hand that over first.",
        interview: "If you’re asked about risks, be concrete. It may use a function that doesn’t exist, miss a permission check, or write a test that only confirms its own mistake. Reading the change carefully is now a bigger part of the job.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It doesn’t replace understanding. If you can’t tell whether the answer is right, you can’t use it safely.",
        dev: "More speed isn’t always more output. If a change takes two minutes to write and an hour to review, it was too big. Ask for smaller ones.",
        interview: "\"It writes 80 percent of our code\" says little. Ask how much of it is still there three months later.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Hand over what you could check yourself.",
        dev: "A goal, the files, an example, a check.",
        interview: "Writing gets cheaper, and judging gets more valuable.",
      },
    },
  ],
};

export default cursorAndClaude;
