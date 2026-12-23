const paperUberQueryGpt = {
  slug: 'paper-uber-querygpt',
  kind: 'paper',
  title: "Uber: Asking the Database in Plain English",
  promise: "The first version searched for similar tables and hoped. The one that worked split the job into small decisions, and let people correct the riskiest one.",
  source: "Uber, 2024",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Uber's data platform handles about 1.2 million interactive queries a month. To write one, you need to know which tables to use, out of a great many, and how to join them. QueryGPT set out to let people ask in English and get working SQL.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The first try looked for tables that seemed similar to the question and gave them to a model. It was fine for a few tables and poor for many. So they broke the job up: first decide what part of the business the question is about, then choose the tables, then drop the columns that do not matter, and only then write the query.",
        dev: "Matching a question against `CREATE TABLE` text did not work well, because the two look nothing alike. Grouping tables and example queries into workspaces such as Mobility or Ads gave the search a much smaller target. Each later step is a model with one narrow job.",
        interview: "The interesting move is turning one generation problem into three classification problems and a small generation problem. Their own summary is that models do well when given a single unit of work, and less well with a broad one.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["Which area is this about?", "An intent agent maps the question to one or more business workspaces."],
        ["Which tables?", "A table agent proposes a list, and the person can approve or edit it."],
        ["Which columns?", "A pruning agent removes irrelevant ones. Some tables have more than 200, enough to overflow the prompt."],
        ["Write the SQL", "The model gets the trimmed tables, similar example queries and Uber's own rules, and returns a query with an explanation."],
      ],
    },
    {
      type: 'numbers',
      items: [
        ["1.2M", "interactive queries a month on the platform"],
        ["10 to 3 min", "to write a query, taking 10 minutes as their own conservative estimate"],
        ["78%", "of about 300 daily users in the limited release said it saved them time"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "The time saving is an estimate, not a stopwatch. They assumed ten minutes per query and compared with that.",
        dev: "The 78% is what users said, in a limited release, among people who chose to use it. And a query that runs is not a query that is right. Wrong SQL returns numbers that look exactly like correct ones.",
        interview: "The hard question is silent error. How often does a plausible query answer a slightly different question? The table confirmation step helps, but only if the person knows the tables, and those are the people who need the tool least.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Put a person at the step where mistakes are most common, not at the end.",
        dev: "Narrow the domain before you search. Give each model call one decision. Score every step separately, so you know which one failed.",
        interview: "Decompose until each step can be checked. The evaluation follows the same cut: right area, right tables, runs, returns rows, resembles the reference query.",
      },
    },
    {
      type: 'deeperDive',
      content: "Uber's post is unusually frank about the versions that did not work, and that is the best part. It pairs well with [how to know if your AI got better](/explained/evals-and-llm-judges).",
      links: [
        { label: "QueryGPT: Natural Language to SQL Using Generative AI", url: 'https://www.uber.com/blog/query-gpt/' },
      ],
    },
  ],
};

export default paperUberQueryGpt;
