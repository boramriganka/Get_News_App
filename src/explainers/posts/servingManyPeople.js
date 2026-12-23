const servingManyPeople = {
  slug: 'kv-cache-and-batching',
  title: "How One Model Serves Many People at Once",
  promise: "A model writes one token at a time. Two ideas make that affordable: remember what you already worked out, and never leave a seat empty.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'ServingLab',
  sections: [
    {
      type: 'what',
      content: "A language model writes its answer one token at a time, and every token needs to look back at everything before it. The KV cache is where the model keeps its notes on that earlier text, so it does not work them out again. Batching means running many conversations through the machine together. Between them they decide how many people one GPU can serve.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Picture a shared auto. It burns the same fuel with one passenger as with four, so it pays to fill the seats. A good driver does not wait for everyone's trip to end before picking up someone new. As soon as one person gets off, the next gets on.",
        dev: "The cache is memoization for attention: keys and values for old tokens never change, so keep them. Batching is about memory traffic. Each step reads all the weights from GPU memory, and that read costs the same whether it produces one token or thirty-two.",
        interview: "Two phases with different limits. Prefill processes the prompt in parallel and is limited by compute. Decode makes one token per step and is limited by memory bandwidth. Say that early and most of the follow-ups answer themselves.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It is why a long chat costs more than a short one, even if your last question was tiny. The notes on the whole conversation have to be kept ready.",
        dev: "The cache is often what fills the GPU, not the model. If you size a deployment by the weights alone, it works in testing and falls over when people have long conversations at the same time.",
        interview: "It connects several things that look separate: price per token, context limits, time to first token, and why hosted prompt caching is cheap. All of them are about reusing or moving keys and values.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "When the model reads your message, it writes down two short lists of numbers for every token. For each new token it writes, it only has to make notes on that one and read the old ones. Meanwhile the machine works on many people's answers in the same step.",
        dev: "The size is easy to work out:\n\n```\nbytes per token = 2 x layers x kv_heads x head_dim x bytes\nLlama 3 8B      = 2 x 32 x 8 x 128 x 2 = 128 KiB\n```\n\nEight thousand tokens for 32 people is 32 GiB. The model itself is about 15.\n\nContinuous batching rebuilds the batch at every step: finished requests leave, waiting ones join. PagedAttention stores the cache in small blocks, like memory pages, so no request has to reserve space for the longest answer it might give.",
        interview: "The cache removes recomputation, not reading. Each step still attends to every earlier token, so work per step grows with length. Grouped-query attention shrinks the cache by letting several query heads share one key and value head: Llama 3 8B has 32 and 8, a fourfold saving.\n\nSpeculative decoding attacks the sequential part. A small model drafts a few tokens, the large one checks them in a single pass, and rejection sampling keeps the output distribution the same as before.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, eight people want answers of different lengths and there are four seats. If everyone waits for the slowest person in their group, it takes 20 steps. If seats are refilled as they free up, it takes 14.",
        dev: "Slide the conversation length to 32 thousand tokens with 32 people. The cache alone needs 128 GiB, more than most single GPUs have. The usual ways out are fewer people per GPU, a cache stored in 8 bits, or a model with fewer key and value heads.",
        interview: "Asked to add a cache to a small transformer, expect two bugs. Positions restart at zero for each new token unless you pass the offset. And the causal mask gets applied to a one-token query, which should see everything before it. The test is simple: cached and uncached generation must give the same logits.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The model does not remember you. The notes belong to one conversation and are thrown away. If a chat app seems to remember last week, it saved some text and is sending it again.",
        dev: "A GPU that reports 100% use may be mostly idle. That number says something was running, not how much of the chip was busy. Look at tokens per second and at a profiler timeline.",
        interview: "\"Batching adds latency\" is only true of fixed batches. With continuous batching, throughput climbs with little cost per token until you run out of cache memory or compute. Know which of the two you will hit first.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Keep the notes, fill the seats. Nearly everything else in serving is a refinement of those two.",
        dev: "Size for the cache, not only the weights. Use a server that does continuous batching, such as vLLM, before you write anything clever.",
        interview: "Prefill is compute-bound, decode is bandwidth-bound, the cache grows with context times users. From those three you can derive most of the design.",
      },
    },
    {
      type: 'deeperDive',
      content: "The vLLM post introduced paged caches and has clear diagrams. The Orca paper is where step-by-step batching comes from. For what the keys and values are in the first place, start with what attention does.",
      links: [
        { label: "vLLM: PagedAttention", url: 'https://blog.vllm.ai/2023/06/20/vllm.html' },
        { label: "Orca: a serving system for transformer models (OSDI 2022)", url: 'https://www.usenix.org/conference/osdi22/presentation/yu' },
        { label: "Fast Inference from Transformers via Speculative Decoding", url: 'https://arxiv.org/abs/2211.17192' },
      ],
    },
  ],
};

export default servingManyPeople;
