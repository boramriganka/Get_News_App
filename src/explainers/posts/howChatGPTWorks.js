const howChatGPTWorks = {
  slug: 'how-chatgpt-works',
  title: "How ChatGPT Works",
  promise: "It writes one small piece of text at a time, and each piece is a guess. That explains what it’s good at, and why it makes things up.",
  category: 'ai',
  publishedAt: '2026-06-01',
  featured: true,
  interactiveId: 'TokenPipeline',
  sections: [
    {
      type: 'what',
      content: "When ChatGPT answers you, it isn’t looking anything up. It reads your question and guesses which piece of text would come next. Then it adds that piece and guesses again, until the answer is finished.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Your text is cut into small pieces called tokens, often a word or part of one. The model gives every token it knows a score for how well it fits here, and picks one of the best. Everything it has written so far counts for the next guess, which is why the sentences hang together.",
        dev: "Each step takes the whole conversation as input and returns one probability per token in the vocabulary. One token is sampled and appended, and the loop runs again until a stop token comes up. Temperature changes how often it picks something other than the favourite. It makes the output more varied or more predictable, and never more correct.",
        interview: "It’s a decoder-only transformer. Pre-training minimises the error in predicting the next token over a very large amount of text. Fine-tuning on examples and on human preferences then turns something that continues text into something that answers. While generating, the keys and values of earlier tokens are cached, so each step only computes attention for the new one.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Ask for a name for a sourdough bakery and it’s excellent, because there are thousands of good answers. Ask for the phone number of a bakery in your street and it may invent one. To the model the two questions look the same: what would a good answer look like?",
        dev: "Paste in a function and ask what it misses. You’ll get useful suggestions, because the model has seen many reviews of similar code. Some of them will concern cases your function already handles. Treat it as a fast colleague who hasn’t run anything.",
        interview: "Hallucination follows from the objective. The training rewards likely text, and for a question with a rare answer a plausible invention can be more likely than \"I don’t know\". That’s why systems that need facts add retrieval, tools or checks around the model.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It can sound completely sure and be wrong. The tone doesn’t tell you anything, because confident text is simply the kind of text it learned from.",
        dev: "It doesn’t learn from your conversation while you have it. It only sees what’s in the context window. Start a new chat and that’s gone, unless the app saves notes and puts them back in.",
        interview: "\"It only predicts the next token\" is true, and it’s a poor argument that it can’t do much. To predict the last line of a detective story well, you have to keep track of the story. The open question is how far that goes.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "It’s very good when many answers would be fine. Check it when only one is right.",
        dev: "Use it for drafts that you can test. Give it tools and sources for anything that has to be true.",
        interview: "Explain the loop, name the training stages, and derive hallucination from the objective. Those three cover most of what gets asked.",
      },
    },
    {
      type: 'deeperDive',
      content: "The 2017 paper introduced the architecture. The InstructGPT paper explains how a text predictor was turned into an assistant.",
      links: [
        { label: 'Attention Is All You Need (2017)', url: 'https://arxiv.org/abs/1706.03762' },
        { label: 'InstructGPT paper (RLHF)', url: 'https://arxiv.org/abs/2203.02155' },
      ],
    },
  ],
};

export default howChatGPTWorks;
