const prReviewChecklist = {
  slug: 'frontend-pr-review-checklist',
  title: "What to Look For in a Frontend PR",
  promise: "The things tests tend to miss: edge cases, performance, accessibility.",
  category: 'tools',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'PRChecklist',
  sections: [
    {
      type: 'what',
      content: "Tests check what somebody thought of. A review is the chance to find what nobody did: the empty list, the slow phone, the person who uses only a keyboard. This is a list of the questions that find the most.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Imagine three people using the change. One has a slow connection. For one of them the request fails. One doesn’t use a mouse. Walk through the page as each of them, and you’ll find most of the problems.",
        dev: "Start with the description: does the code do what it says? Then look at what’s missing. Is there a loading state, an error state, an empty state? What happens on a double click, or when two answers arrive in the wrong order? Leave names and formatting for last, or to the tools.",
        interview: "Order your comments by what they’d cost later. Data loss and security come first, then wrong behaviour, then access, then speed, and taste comes last. Mark which ones have to be fixed, so the author doesn’t have to guess.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "A list of orders looks great in the screenshot. A new customer has none and sees a blank page, and thinks the shop is broken.",
        dev: "Open it with the network set to slow, and press Tab through the whole form. It takes two minutes and finds more than reading the code twice.",
        interview: "Asked about a pull request with 2,000 lines, say that you’d ask to have it split. People read the first few hundred lines properly and skim the rest.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A review isn’t an exam. \"I don’t understand this part, can you explain it?\" is a good comment.",
        dev: "Approving quickly isn’t kind. Neither is twenty remarks about style. Say the two things that matter.",
        interview: "Reviews don’t find every bug, and they aren’t meant to. They also spread knowledge, so that more than one person can change that code.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Look for what isn’t there.",
        dev: "Slow network, failed request, keyboard only, no data.",
        interview: "Rank by cost, separate must from could, keep changes small.",
      },
    },
  ],
};

export default prReviewChecklist;
