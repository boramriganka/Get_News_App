const attentionTransformers = {
  slug: 'attention-and-transformers',
  title: "What Attention Does in a Transformer",
  promise: "How a model works out which other words matter to the one it is reading.",
  category: 'ai',
  publishedAt: '2026-06-01',
  featured: true,
  interactiveId: 'AttentionMatrix',
  sections: [
    {
      type: 'what',
      content: "\"The trophy didn’t fit in the box because it was too large.\" You know that \"it\" is the trophy. You looked back and picked the word that makes sense. Attention is how a language model does the same.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Each word asks every other word how much it matters right now. The answers are numbers. Then each word takes in a bit of the others, more from those that matter and less from the rest. After that, \"it\" carries some of the meaning of \"trophy\".",
        dev: "Every token is turned into three vectors: a query (what am I looking for?), a key (what do I offer?) and a value (what do I pass on?). Compare queries with keys, turn the results into weights, and mix the values:\n\n```\nweights = softmax(Q @ K.T / sqrt(d))\noutput  = weights @ V\n```\n\nSeveral of these run side by side and can look for different things. They’re called heads.",
        interview: "Dividing by the square root of the dimension keeps the scores from growing with vector size, which would push softmax into a region with almost no gradient. The cost grows with the square of the length, since every token is compared with every other. In a model that generates text, a mask hides the tokens that come later.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, choose \"The bank by the river\" and look at \"bank\". It leans on \"river\". Without that word nothing would say whether you can fish there or open an account.",
        dev: "In code, \"return\" has to look back at the parameters. Older networks read from left to right and had to carry everything along in one small memory. Attention reaches back directly, however far it is.",
        interview: "Against recurrent networks there are two gains. The path between two distant words is one step instead of many. And all positions are computed at once in training, which suits graphics cards. The second did at least as much for its success as the first.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It isn’t attention in the human sense. Nobody is concentrating. It’s a table of weights that was learned because it makes the guesses better.",
        dev: "A high weight doesn’t prove that a word caused the answer. Information also flows around it, through other layers. Attention pictures are good for getting a feeling and weak as evidence.",
        interview: "The layers between the attention layers matter just as much. A large part of the parameters sits in those feed-forward layers, and much of what the model knows seems to be stored there.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Words get their meaning from the words around them. Attention decides which ones.",
        dev: "Query, key, value: compare, weigh, mix. The rest is plumbing.",
        interview: "Be able to write the formula, explain the square root, and say what the quadratic cost means for long texts.",
      },
    },
    {
      type: 'deeperDive',
      content: "The Illustrated Transformer explains the same with very good pictures.",
      links: [
        { label: 'The Illustrated Transformer', url: 'https://jalammar.github.io/illustrated-transformer/' },
        { label: 'Attention Is All You Need', url: 'https://arxiv.org/abs/1706.03762' },
      ],
    },
  ],
};

export default attentionTransformers;
