const mlpCharacterLanguageModel = {
  slug: 'mlp-character-language-model',
  title: "From Counting Letters to Learning Them",
  promise: "The simplest language model is a table of counts. Here’s why that stops working, and the idea that replaced it.",
  category: 'ai',
  publishedAt: '2026-06-17',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "The simplest way to guess the next letter is to count. Look through many names, and write down what follows each letter. It works a little. If you want to look back further than one letter, though, the table gets out of hand very quickly.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "With one letter of history you need a table of 27 rows. With two it’s 729, with three almost 20,000, and with ten there are more rows than you could ever fill. So instead of remembering every case, the newer idea is to describe each letter with a few numbers. Letters that behave alike get similar numbers, and what’s learned about one helps with the others.",
        dev: "A count table has nothing to say about a combination it never saw. A model with learned vectors does, because the new combination lies close to ones it knows. That’s the difference between looking up and generalising. It’s also why the number of parameters stays small while the history grows.",
        interview: "The 2003 design has a shared embedding table, a hidden layer with `tanh`, and softmax over the vocabulary. Two practical lessons come from training it. Starting weights have to be scaled, or the `tanh` units saturate and their gradients vanish. Normalising the values inside the network makes it much less sensitive to that.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Suppose the model has often seen \"ema\" and never \"oma\". The table gives up. The learned model has noticed that \"e\" and \"o\" are both vowels, so it makes a sensible guess.",
        dev: "If you force the vectors down to two numbers, you can draw them. The vowels form a group, and rare letters such as \"q\" sit at the edge. It’s also too narrow to work well, and ten numbers per letter do much better.",
        interview: "If training is slow, compare the size of each update with the size of the weights. Around one part in a thousand is healthy. Much less means it hardly learns, and much more means it’s being thrown about.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Older doesn’t mean useless. A count table is fast, easy to understand, and a good first thing to compare with.",
        dev: "Batch normalisation isn’t free. It makes every example depend on the others in its batch, and it behaves differently in training and in use. That has caused many quiet bugs.",
        interview: "This isn’t a transformer. It looks at a fixed number of letters and squeezes them together at once. What it shares with one is the idea of learned vectors, and the training.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Don’t memorise every case. Learn what things have in common.",
        dev: "Learned vectors are what lets a model say something useful about input it has never seen.",
        interview: "Explain why counting explodes, and why sharing parameters avoids it.",
      },
    },
    {
      type: 'deeperDive',
      content: "The original paper from 2003 is still a good read.",
      links: [
        { label: 'A Neural Probabilistic Language Model (2003)', url: 'https://www.jmlr.org/papers/volume3/bengio03a/bengio03a.pdf' },
        { label: 'Delving Deep into Rectifiers (2015)', url: 'https://arxiv.org/abs/1502.01852' },
      ],
    },
  ],
};

export default mlpCharacterLanguageModel;
