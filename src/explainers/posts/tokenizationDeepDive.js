const tokenizationDeepDive = {
  slug: 'tokenization-deep-dive',
  title: "How Text Becomes Tokens",
  promise: "A language model never sees your letters. It sees numbered pieces, and how the pieces are cut explains the price, the limits and some odd mistakes.",
  category: 'ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'TokenizerLab',
  sections: [
    {
      type: 'what',
      content: "Before a model reads your text, a tokenizer cuts it into pieces and swaps each piece for a number. The pieces are called tokens. A common word is often one token, and an unusual one is several. The model works only with the numbers, and everything you are charged for or limited by is counted in them.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Think of a box of rubber stamps. There is a stamp for \"the\" and a stamp for \"ing\", because those come up all the time. There is no stamp for your surname, so you print it with smaller ones. The more ordinary your sentence, the fewer stamps you need.",
        dev: "It is compression with a dictionary that was fixed before you arrived. The dictionary was built from one body of text, so text that resembles it packs well and everything else packs badly.",
        interview: "Define it as a reversible mapping from strings to integers, learned from data once and then frozen. The word to stress is frozen: the model was trained against these exact pieces, so you cannot swap the tokenizer later.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "If every word had its own number, the list would never end: names, typos, new slang, every language. If every letter had its own number, a page would be thousands of steps long. Pieces of words are the compromise.",
        dev: "Cost and context limits are per token, so this is a budgeting matter. Code, JSON, long numbers and many non-English languages use more tokens per character than English prose. Measure with the tokenizer of the model you are paying for.",
        interview: "The size of the vocabulary is a trade. Larger means shorter sequences, and attention is expensive in sequence length. But the input table and the output layer both grow with it. GPT-2 used about 50 thousand entries. GPT-4o's tokenizer has about 200 thousand.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Start with single letters. Find the two neighbours that appear together most often and glue them into one piece. Count again and repeat, thousands of times. The list of gluings is the tokenizer. To read new text, do the same gluings in the same order.",
        dev: "This is byte-pair encoding. Training produces an ordered list of merges. Encoding replays it:\n\n```\nt h e r e\nth e r e     merge 1: t + h\nthe r e      merge 2: th + e\nthe re       merge 9: r + e\n```\n\nReal tokenizers start from bytes and not letters, so no input is impossible. Before merging, text is split on a pattern that usually keeps a space attached to the word after it. That is why \" the\" and \"the\" are different tokens.",
        interview: "The point to get right: BPE applies merges by the order they were learned. It does not look for the longest piece in the vocabulary. The two often agree, and when they do not, order wins. WordPiece, used by BERT, does take the longest match, so knowing which is which shows you have looked.\n\nSentencePiece's unigram model is a third approach: it scores whole segmentations and picks the most likely.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "Slide the demo to zero and every letter is alone. Move it right and \"the\" snaps together early, because it is everywhere in the five lines it learned from. \"zebra\" never does. It has not seen one.",
        dev: "Type `2024`. The training text had no digits, so it stays in four pieces. Real tokenizers differ here: some split every digit, while OpenAI's recent ones group up to three. Either way 2024 and 2025 may be cut in ways that hide how close they are, which is one reason models slip on arithmetic.",
        interview: "Type `नमस्ते`. It falls apart completely, since nothing like it was in the training text. That is the token tax in miniature: languages that were rare in the tokenizer's data cost more to use, fit less into the context window and take more steps to generate.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "A token is not a word. In English, 100 tokens is roughly 75 words, but that rule is no use for code or for Hindi.",
        dev: "Asking a model to count the letters in a word is asking about something it was not shown. It may answer correctly because it has learned spellings, but it is not looking at letters. If characters matter, handle them in code.",
        interview: "Tokens are not units of meaning. The boundaries come from counting, so they often land in the middle of a stem. When a model does something strange with a rare string, check the split before you invent a deeper reason.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "The model reads pieces, not words. Ordinary text makes big pieces, unusual text makes small ones.",
        dev: "Do not estimate from character counts. Run the real tokenizer on a real sample, especially for code and for languages other than English.",
        interview: "Learned by frequency, applied in merge order, frozen before the model is trained. Then connect it to what follows: [guessing the next token](/explained/tokens-and-next-word-prediction).",
      },
    },
    {
      type: 'deeperDive',
      content: "OpenAI's tiktoken is quick to try and lets you see each piece. Hugging Face's summary compares BPE, WordPiece and unigram side by side. Andrej Karpathy's lecture builds a full tokenizer from nothing and spends a good while on what goes wrong.",
      links: [
        { label: "tiktoken on GitHub", url: 'https://github.com/openai/tiktoken' },
        { label: "Hugging Face: Summary of the tokenizers", url: 'https://huggingface.co/docs/transformers/en/tokenizer_summary' },
        { label: "Karpathy: minbpe", url: 'https://github.com/karpathy/minbpe' },
      ],
    },
  ],
};

export default tokenizationDeepDive;
