const didItGetBetter = {
  slug: 'evals-and-llm-judges',
  title: "How to Know If Your AI Got Better",
  promise: "You changed the prompt and it feels improved. An eval is how you find out, and a model can do the marking if you check the marker first.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'JudgeLab',
  sections: [
    {
      type: 'what',
      content: "An eval is a fixed set of real questions, the answers your system gives, and a rule for marking them. You run it after every change, so that better and worse stop being a feeling. When there are too many answers for people to mark, a second model can do it. That model is called a judge, and it needs testing as well.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A driving examiner uses the same route for everyone, including the nasty junction. When there are too many learners, you train a second examiner. First you have both mark the same hundred drives, and look at where they disagree. Only then do you trust the new one alone.",
        dev: "It is a regression suite for something that is not deterministic. Same idea: fixed inputs, run on every change, block the merge on failure. The difference is that you need enough cases to tell a change from noise.",
        interview: "Three parts: where the cases come from, how the judge was validated, and what rule turns scores into ship or do not ship. Weak answers cover the first. Strong ones spend their time on the other two.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Without it, you try three questions, they look good, and you ship. The fourth question was the one that mattered.",
        dev: "Prompts have side effects. Fixing the tone of refunds can break the format of invoices. You will not see that by hand, because you will only look at refunds.",
        interview: "It is what lets you change anything at all: a new model, a cheaper one, a different search. Teams without evals tend to stay on old models because nobody can say what would break.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Start by reading. Take fifty real conversations and write down what went wrong in each. The same few problems will keep appearing. Those become your test. For each question, decide what a pass looks like, in one sentence that two people would agree on.",
        dev: "Use code wherever code can decide: is it valid JSON, did it call the right tool, does the total match. Keep the judge for things like \"does this follow from the source\". Ask it for pass or fail with a reason, not a score out of five. Nobody can say what separates a three from a four, including the model.\n\nThen check the judge against a hundred or so answers you marked yourself.",
        interview: "Report two rates for the judge: how many good answers it passes, and how many bad ones it catches. Known biases are favouring the first of two options, longer answers, and text from its own model family. Swap the order, write concrete criteria, and use a different family if you can.\n\nWhen comparing two versions, run both on the same cases and look only at the ones that changed. That paired comparison needs far fewer cases than comparing two pass rates.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, the vague judge agrees with the person 16 times out of 20. That sounds fine. But of the seven bad answers it catches three. The other four would have gone to customers with a tick next to them.",
        dev: "Now move the slider. A new prompt scores 73% against 70%. On 100 cases, the true difference could be anywhere from about 10 points worse to 15 better. You would need around two thousand cases to be sure, or the paired comparison.",
        interview: "\"The model is confidently wrong on high-risk questions.\" Measure first: collect those questions, record confidence and correctness, and see whether they are related at all. If they are, set a threshold and hand the rest to a person. If they are not, no threshold will help, and you need sources or a separate check.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A judge is not a neutral referee. It is another model with opinions, and it can be charmed by a long, well-written wrong answer.",
        dev: "One blended number hides the thing you care about. Two points up overall can contain ten points down on refunds. Break results down by kind of question, and block on the ones that matter.",
        interview: "For agents, passing once is not passing. If a task succeeds 80% of the time, it succeeds four times in a row only 41% of the time. The tau-bench authors call this pass^k, and it is the number a customer actually feels.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Read what went wrong, write it down as a test, and run the test every time.",
        dev: "Fifty real failures beat a framework. Code checks before judges, pass or fail before scores, and always an interval.",
        interview: "Validate the judge on failures caught. Compare on the same cases. Decide the rule for shipping before you see the result.",
      },
    },
    {
      type: 'deeperDive',
      content: "Hamel Husain's guide is the most practical thing written on judges, and starts where you should, with reading your data. Eugene Yan surveys the research on when they can be trusted.",
      links: [
        { label: "Hamel Husain: Using LLM-as-a-Judge", url: 'https://hamel.dev/blog/posts/llm-judge/' },
        { label: "Eugene Yan: Evaluating LLM-evaluators", url: 'https://eugeneyan.com/writing/llm-evaluators/' },
        { label: "tau-bench", url: 'https://arxiv.org/abs/2406.12045' },
      ],
    },
  ],
};

export default didItGetBetter;
