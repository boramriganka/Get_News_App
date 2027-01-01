const engineOfLearning = {
  slug: 'engine-of-learning-model-training',
  title: "What Happens When a Model Trains",
  promise: "Guess, measure how wrong it was, nudge every weight, repeat. Plus how to pick a learning rate.",
  category: 'ai',
  publishedAt: '2026-06-17',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Training a model means letting it guess, telling it how wrong it was, and changing it a tiny bit so that the next guess is better. Then you do that a few million times. Nobody tells it the rules.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Imagine walking down a foggy hill. You can’t see the valley, but you can feel which way is down, so you take a small step and feel again. The height is the error. The size of your step is called the learning rate. Steps that are too big carry you over the valley, and with tiny ones you never get there.",
        dev: "One step of it, in PyTorch:\n\n```\nloss = error(model(x), y)\nloss.backward()       # which way is up, for every weight\noptimizer.step()      # a small step the other way\noptimizer.zero_grad()\n```\n\nIf you change only one setting, change the learning rate. Try values a factor of ten apart, and take one a bit below the point where the loss starts to jump.",
        interview: "The gradient comes from a small random batch, so it’s noisy and cheap, and the noise does little harm. Common practice is a short warm-up, then a rate that falls over time. Large steps find the right region and small ones settle in it.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "A model that learns to read handwriting starts by guessing one digit in ten correctly, like you would with your eyes closed. After seeing the whole set of examples a few times, it gets most of them right.",
        dev: "Before the first step, check the loss. With ten classes and no knowledge it should be about 2.3, which is the logarithm of 10. If it’s much higher, something is wrong before training has even begun.",
        interview: "Know how to read two curves. If training and validation error both stay high, the model is too small or hasn’t trained enough. If only the training error falls, it’s memorising, and you need more data or more restraint.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A lower error during practice isn’t the goal. A student who learns the old exams by heart does well on those and badly on a new one. So you keep some examples hidden and test with them.",
        dev: "If you look at the test set again and again while tuning, you’re slowly training on it yourself. Keep a last set that you use once.",
        interview: "The bottom of the hill isn’t really the aim. In large networks many different valleys are about equally good, and which one generalises is still an open question.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Guess, measure, adjust. Small steps, very many times.",
        dev: "Check the first loss, find a learning rate, and watch the validation curve.",
        interview: "Be able to explain noise, learning rate schedules and the gap between the two curves without notes.",
      },
    },
    {
      type: 'deeperDive',
      content: "Two readable papers: one on choosing a learning rate, and one on what happens when everybody tests on the same set for years.",
      links: [
        { label: 'Cyclical Learning Rates (2017)', url: 'https://arxiv.org/abs/1506.01186' },
        { label: 'CIFAR-10.1 benchmark leakage', url: 'https://arxiv.org/abs/1806.00451' },
      ],
    },
  ],
};

export default engineOfLearning;
