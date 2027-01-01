const frontendArchitecturesAI = {
  slug: '6-architectures-frontend-career-ai',
  title: "What to Learn When AI Writes the Components",
  promise: "If a tool can write the button, what’s left for a frontend developer? Six things, and when each one is useful.",
  category: 'frontend',
  publishedAt: '2026-06-19',
  featured: true,
  sections: [
    {
      type: 'what',
      content: "AI tools are good at writing one component. They’re much weaker at deciding how the parts fit together, where the data comes from and how to notice a mistake. That’s where a frontend developer is still needed, and these six ideas are a good place to start.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "When bricks get cheap, you need somebody who knows where the walls go. The six ideas: build one feature from screen to database. Give a page its own small server that fetches just what it needs. Keep all code in one place. Let the AI choose only from parts you’ve approved. Send long answers to the page bit by bit. And decide whether a page is made in advance or when somebody opens it.",
        dev: "In one line each. Vertical slices: one person builds a feature from screen to database. Backend for the frontend: a small server that gives your page exactly the data it needs. One repository: shared code and tools in one place. Generated interfaces: the model chooses from components you’ve approved. Server-sent events: the server streams text to the page. And choosing when a page is built: in advance, on request, or in the browser.",
        interview: "What they share is a small area of damage. If a change, written by a person or a machine, can only break one slice, you can accept it faster. Say that first, and then name the pattern.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Somebody asks a chat for restaurants nearby. A wall of text is a poor answer, and a map is a good one. The model picks \"map\" from a list of things it’s allowed to show. You built the map, and you wrote the list.",
        dev: "Streaming an answer needs less than most people think. The server keeps the response open and writes line by line:\n\n```\nconst events = new EventSource('/api/answer?id=7');\nevents.onmessage = (e) => append(e.data);\n```\n\nYou need a WebSocket only if the browser also has to talk back all the time.",
        interview: "Know when not to. A backend for the frontend is one more thing to run, and with one app and one API you don’t need it. A page that looks the same to everybody can simply be built in advance.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "You don’t have to learn all six. Look at what hurts in your project and take that one.",
        dev: "Rendering on the server isn’t automatically faster. The page can be visible and still not react, because its code hasn’t arrived.",
        interview: "A design system isn’t only a set of components. With AI tools it’s also the limit they have to stay within, and without one every screen comes out slightly different.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Learn to decide where things go. Writing them is getting easy.",
        dev: "Keep parts small, give each page the data it needs, and let the machine choose only from what you approved.",
        interview: "For each pattern, know the problem it solves and the day you wouldn’t use it.",
      },
    },
  ],
};

export default frontendArchitecturesAI;
