const tokenPrediction = {
  slug: 'tokens-and-next-word-prediction',
  title: "Guessing the Next Word",
  promise: "A language model scores every token it knows, then picks one. What those scores look like.",
  category: 'ai',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'TokenPredictor',
  sections: [
    {
      type: 'what',
      content: "A language model has one job: look at some text and say what comes next. It doesn’t give one answer, though. It gives every option a score. The demo shows what those scores look like.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "After \"The capital of France is\", nearly all of the score goes to \"Paris\". After \"My favourite colour is\", it’s spread over many colours. The model picks one, adds it to the text and starts again with the longer text.",
        dev: "The model outputs a raw score for each token, and softmax turns the scores into probabilities. You can bend them before choosing:\n\n```\nprobs = softmax(scores / temperature)\n```\n\nBelow 1 the favourite gets stronger, above 1 the others get more of a chance. Top-p cuts off the unlikely tail, so that a strange token can’t slip in by bad luck.",
        interview: "Training minimises cross-entropy between the predicted distribution and the token that really came next. Every position in the text is an example, so no labels are needed. That’s why the method scales with the amount of text you have.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Your phone’s keyboard does a small version of this. It looks at your last few words and offers three. A language model looks at thousands of words, and that turns guessing into something that can write an essay.",
        dev: "Greedy decoding always takes the top token and tends to repeat itself in longer text. For code or data extraction you want a low temperature. For ten different product names you want a higher one.",
        interview: "A favourite follow-up: why not always take the most likely sentence? Because the likeliest text is often dull and repetitive. Human writing is regularly a little surprising, and sampling with a cut-off tail gets closer to that.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A high score doesn’t mean \"true\". It means \"this often follows that\". Something wrong that’s repeated often gets a high score as well.",
        dev: "Setting the temperature to 0 makes answers more repeatable, not more correct. If the favourite is wrong, you now get the wrong answer every time.",
        interview: "Don’t confuse the probability of a token with the model’s confidence in a fact. A correct answer can be split over several phrasings, and each of them gets a low number.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "It’s always answering \"what usually comes next?\", and never \"what is true?\".",
        dev: "You control how it chooses. You don’t control what it knows.",
        interview: "Know softmax, temperature, top-p and cross-entropy, and be able to say what each one changes.",
      },
    },
    {
      type: 'deeperDive',
      content: "See how a real tokenizer splits your own sentence, or read the paper that showed how far plain prediction can go.",
      links: [
        { label: 'Tiktokenizer (interactive token visualizer)', url: 'https://tiktokenizer.vercel.app' },
        { label: 'GPT-2 paper: Language Models are Unsupervised Multitask Learners', url: 'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf' },
      ],
    },
  ],
};

export default tokenPrediction;
