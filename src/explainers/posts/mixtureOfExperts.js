const mixtureOfExperts = {
  slug: 'mixture-of-experts',
  title: "Mixture of Experts: A Model That Mostly Sits Idle",
  promise: "Some large models use only a fraction of themselves on each word. How that works, and what it does not save you.",
  category: 'ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'ExpertsLab',
  sections: [
    {
      type: 'what',
      content: "In an ordinary language model, every part works on every token. In a mixture of experts, some layers are split into several smaller networks called experts, and a small router sends each token to one or two of them. The rest do nothing for that token. The model can hold far more than it has to compute.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A hospital has many specialists. You see the front desk, then one or two of them. The hospital is large, but your visit is not. It still has to pay for the whole building.",
        dev: "It is a request router in front of a pool of services, and each request touches two of them. Compute per request stays flat as the pool grows. Memory does not, because every service has to be running. And like any router, it can develop hot spots.",
        interview: "Call it conditional computation: which parameters run depends on the input. Then give the two numbers that matter, total parameters and active parameters, and say what each one costs.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Bigger models tend to know more, but they are slower and cost more to run. This is a way to get some of the first without all of the second.",
        dev: "Running cost follows the parameters that do work, so adding experts adds capacity at almost no extra arithmetic per token. DeepSeek-V3 is a clear case: 671 billion parameters, about 37 billion at work on any token.",
        interview: "At the same compute, a sparse model usually reaches a lower loss than a dense one. The price is memory, traffic between devices and a harder training problem. If you serve few users at a time, the idle experts are expensive furniture.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The router gives each expert a score for this token. The top one or two are chosen, each does its work, and their answers are blended according to the scores. Nobody decides what each expert is for. That settles itself during training.",
        dev: "The router is one linear layer:\n\n```\nscores  = x @ W_router\ntop     = the k highest scores\nweights = softmax(top)\ny       = sum(weights[i] * expert[i](x))\n```\n\nOnly the feed-forward layers are split like this. [Attention](/explained/attention-and-transformers) is still shared by every token.",
        interview: "Left alone, routers collapse: an expert that gets more tokens improves faster, so it gets even more. The standard remedy adds a loss that grows when the load is uneven. DeepSeek-V3 instead adjusts a small bias per expert, which avoids pulling against the main objective.\n\nIn a batch, each expert has a capacity. Tokens over the limit may be dropped, meaning they skip the layer. With experts spread over many devices, every such layer also needs two all-to-all exchanges, and that is often the real bottleneck.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, take the experts from 8 to 16. The top bar nearly doubles and the bottom one does not move. That is the whole idea.",
        dev: "Mixtral 8x7B is the default setting. The name suggests 56 billion parameters, but the attention layers are shared, so the total is about 47 billion. With two experts per token, about 13 billion do the work. You need memory for 47 and get roughly the speed of 13.",
        interview: "Work it out. An expert has three matrices of 4096 by 14336, about 176 million parameters. Eight of those in 32 layers is 45.1 billion. Shared attention and embeddings add about 1.6. For the active count, use two experts: 11.3 plus 1.6 gives 12.9 billion.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The experts are not a historian, a poet and a programmer. When people look inside, the split seldom matches a subject. It is often closer to punctuation, or word endings, or nothing you could name.",
        dev: "It does not make a model easier to run at home. It lowers arithmetic, not memory, and memory is what a home machine lacks. A dense model the size of the active part is much easier to fit.",
        interview: "It is not an ensemble. An ensemble runs several complete models and combines their answers. Here the choice is made per token and per layer, so a single sentence passes through many combinations of experts.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "A big model that only wakes the parts it needs. Cheap to think with, expensive to store.",
        dev: "When you see two parameter counts, the small one tells you about speed and the large one tells you how much memory to buy.",
        interview: "Active parameters set compute, total parameters set memory, and balance is the hard part of training. If you can do the Mixtral arithmetic on paper, you will not be asked much more.",
      },
    },
    {
      type: 'deeperDive',
      content: "The Switch Transformer paper is the most readable of the early ones and is frank about what went wrong. The Mixtral paper is short, and it includes the analysis showing that experts do not divide up by topic.",
      links: [
        { label: "Switch Transformers (2021)", url: 'https://arxiv.org/abs/2101.03961' },
        { label: "Mixtral of Experts (2024)", url: 'https://arxiv.org/abs/2401.04088' },
        { label: "DeepSeek-V3 technical report", url: 'https://arxiv.org/abs/2412.19437' },
      ],
    },
  ],
};

export default mixtureOfExperts;
