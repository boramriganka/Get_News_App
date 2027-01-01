const greatDecoupling = {
  slug: 'great-decoupling-open-source-offline',
  title: "Open Models and Offline Lives",
  promise: "Some people are moving AI onto their own computers. Others are leaving their phones at home. They want the same thing.",
  category: 'case-studies',
  publishedAt: '2026-06-19',
  featured: true,
  sections: [
    {
      type: 'what',
      content: "Two small movements are growing at the same time. One runs AI on its own machines, so that no company sits in between. The other puts the phone away and meets in a park. They look like opposites, and they’re answers to the same question: who decides how you spend your attention?",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Imagine a town where one company owns the roads, the shops and the café. At first it’s convenient. Then the prices go up, somebody listens in, and there’s nowhere else to go. You can build your own road, or you can walk. Both are ways out.",
        dev: "The road is an open model. You download it, and it runs on your own hardware. Nobody sees what you ask, nobody can change it overnight, and it works without internet. You pay with a good graphics card and some patience, and the best closed models are usually still ahead.",
        interview: "For a company the questions are practical. What happens if the provider raises prices, withdraws a model or changes its rules? An open model you could switch to is worth something even if you never do, because it changes the negotiation.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Groups of young people in New York call themselves Luddites. They leave their smartphones at home, meet outdoors, and draw or read. The original Luddites weren’t against machines either. They were against what the machines were used for.",
        dev: "Try it once with a small open model on a laptop. Turn off the wifi and ask it something. It’s slower and it knows less, and it’s yours.",
        interview: "The case against is fair. Running your own model takes people, power and upkeep. For most small teams a paid service is cheaper, so the better question is which part has to be under your control.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "This isn’t about hating technology. It’s about choosing where it belongs.",
        dev: "\"Open\" has degrees. Often you get the finished model and not the data it was trained on, and some licences limit what you may do. Read them.",
        interview: "Local doesn’t automatically mean safe. You’re now the one who has to install the updates.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "You can take control of your tools, or take a break from them. Both work, and you can do both.",
        dev: "Keep one thing running on your own machine, so you know you could leave.",
        interview: "Ask what it would cost to walk away. That tells you how dependent you are.",
      },
    },
  ],
};

export default greatDecoupling;
