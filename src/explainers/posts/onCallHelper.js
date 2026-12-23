const onCallHelper = {
  slug: 'ai-on-call',
  title: "An Alarm That Only Rings When It Should",
  promise: "Waking someone at 3 am is easy. Waking them once, for the right reason, with a good guess at the cause, takes two very different systems.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'PagerLab',
  sections: [
    {
      type: 'what',
      content: "When a website breaks, something has to notice and someone has to find out why. The noticing is mostly statistics: compare what is happening with what usually happens at this hour. The finding out is where a language model can help, by reading recent changes and past incidents and suggesting where to look. A person still decides.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A smoke alarm that shrieks at every slice of toast gets its battery taken out. A good one waits a moment to be sure and rings once. Then the investigator arrives, asks what changed today, and gives the chief a short list, not a verdict.",
        dev: "Detection is a classifier with a cost for each kind of mistake. Diagnosis is retrieval and ranking over recent changes. Build and measure them separately, since they fail separately.",
        interview: "Split it in two at once. Detection must be fast, cheap and predictable, so no language model. Diagnosis can take a minute and be wrong, so long as it shows its evidence.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Tired people make mistakes, and people who are woken for nothing stop believing the alarm. Then the real one is ignored.",
        dev: "Large systems change constantly. At any moment there are thousands of recent code and settings changes, and one of them is often the culprit. Reading them all at 3 am is not realistic.",
        interview: "A wrong suggestion is worse than none, because it sends people the wrong way while the clock runs. That is why the good designs would rather stay silent than guess.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Learn what a normal Tuesday looks like, minute by minute. If the real numbers fall well below that and stay there, ring. Group everything that rings together into one incident. Then collect what changed just before, compare it with old incidents, and list the likeliest causes.",
        dev: "Two settings matter for detection: how far from normal, and for how long. A common alternative skips forecasting and watches the error budget. If you promise 99.9% over 30 days, burning the budget 14.4 times too fast for an hour uses 2% of the month, which is worth waking someone for.\n\nFor diagnosis, narrow the changes by time and by which services depend on which. Then let the model rank what is left.",
        interview: "Burn-rate alerts use a long window to be sure and a short one to stop promptly after recovery: for example an hour, confirmed over five minutes. Google's workbook derives the numbers.\n\nFor ranking causes, evaluate by replaying old incidents using only what was known when each began. It is easy to leak the answer by including a ticket that was written later.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "The demo starts jumpy: the phone rings more than a dozen times in a day for nothing. Ask for 20 minutes of trouble before ringing and only the real outage is left. The price is that you hear about it 20 minutes in, or a little sooner.",
        dev: "Now try being stricter about how strange things must look, and less strict about how long. You can get to one or two false alarms and notice the outage within 10 minutes. Neither slider is right on its own. They trade different things.",
        interview: "Meta published how they do the second half: rules cut thousands of changes to a few hundred, then a small tuned model ranks them. In their tests the real cause was in the top five 42% of the time. [Their write-up](/explained/paper-meta-root-cause) has a page here.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The AI is not on call. A person is. The AI is the colleague who has already read everything by the time they open the laptop.",
        dev: "Do not put a language model in the alarm itself. It is slower, costs more and is harder to predict than a comparison with last week. Use it after the alarm, not for it.",
        interview: "42% in the top five is not a failing grade. The alternative is starting from thousands. But it does mean that more often than not the list is wrong, so the interface has to show evidence and make it easy to move on.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Ring rarely, ring once, and arrive with a short list.",
        dev: "Choose the delay on purpose. Track how many pages were worth it. Ask responders to mark the true cause, because that is your training data.",
        interview: "Statistics to detect, retrieval and ranking to diagnose, a person to act. Automatic rollback comes last, for one narrow action at a time, once its record justifies it.",
      },
    },
    {
      type: 'deeperDive',
      content: "Google's workbook chapter on alerting works through six designs, each fixing a flaw in the one before. It is the best short read on this subject, with or without AI.",
      links: [
        { label: "Google SRE workbook: Alerting on SLOs", url: 'https://sre.google/workbook/alerting-on-slos/' },
        { label: "Meta: AI for efficient incident response", url: 'https://engineering.fb.com/2024/06/24/data-infrastructure/leveraging-ai-for-efficient-incident-response/' },
      ],
    },
  ],
};

export default onCallHelper;
