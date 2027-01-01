const neuralNetworkPipeline = {
  slug: 'neural-network-pipeline',
  title: "How a Small Neural Network Predicts the Next Letter",
  promise: "Follow one letter through a small network: a number, a vector, a hidden layer, a probability.",
  category: 'ai',
  publishedAt: '2026-06-17',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Give a small network the letters \"emm\" and it says that \"a\" probably comes next. The path from letters to that guess has only four steps, and the largest models follow the same one.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "First, each letter becomes a number, because computers only calculate with numbers. Then each number is exchanged for a short list of values that describe the letter, and the network finds those by itself. The lists are mixed together in the middle. Out comes one score for each letter of the alphabet.",
        dev: "The whole thing is a few lines:\n\n```\nemb    = C[x]                          # look up a vector per letter\nh      = torch.tanh(emb.view(n, -1) @ W1 + b1)\nlogits = h @ W2 + b2                   # one score per letter\nloss   = F.cross_entropy(logits, y)\n```\n\n`C`, `W1` and `W2` start out random. Training is what makes them useful.",
        interview: "Be ready to give the shapes. With 32 examples, 3 letters and 10 values per letter, the lookup gives 32 by 3 by 10, and flattening gives 32 by 30. `view` only changes how the same memory is read, so it costs nothing. Without the `tanh`, two linear layers would collapse into one.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "After training, the lists of the vowels end up close together. Nobody told the network what a vowel is. It found that they behave alike, and putting them side by side made its guesses better.",
        dev: "With 27 characters, an untrained model should have a loss of about 3.3, the logarithm of 27. If you see 20, your starting weights are too large and the model is confidently wrong. Make the last layer’s weights smaller.",
        interview: "A usual extension: what changes for whole words? The vocabulary grows from 27 to tens of thousands, so the lookup table and the last layer become the largest parts. That’s one reason models use pieces of words.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It doesn’t know any names or words. It has only learned which letters tend to follow which.",
        dev: "Looking at more letters doesn’t help by itself. The middle layer has to grow too, or it becomes the narrow part.",
        interview: "The learned lists aren’t a fixed meaning of a letter. They’re whatever helps with this task on this data.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Letters to numbers, numbers to lists, mix them, score the options.",
        dev: "Write this once by hand, and large models stop looking like magic.",
        interview: "Know the shapes at every step and the loss you expect before training.",
      },
    },
    {
      type: 'deeperDive',
      content: "The 2003 paper introduced this design. The makemore project builds it step by step.",
      links: [
        { label: 'A Neural Probabilistic Language Model (2003)', url: 'https://www.jmlr.org/papers/volume3/bengio03a/bengio03a.pdf' },
        { label: 'The makemore series', url: 'https://github.com/karpathy/makemore' },
      ],
    },
  ],
};

export default neuralNetworkPipeline;
