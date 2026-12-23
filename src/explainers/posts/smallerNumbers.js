const smallerNumbers = {
  slug: 'quantization',
  title: "Making a Model Smaller Without Retraining It",
  promise: "Store each number in fewer bits and the model fits in less memory and usually runs faster. The trick is in what you do with the odd large ones.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'QuantizeLab',
  sections: [
    {
      type: 'what',
      content: "A model is billions of numbers. Quantization stores each one less precisely: in 8 or 4 bits where it used to take 16. You lose a little accuracy per number and gain a model a half or a quarter of the size. Because generating text is mostly a matter of moving those numbers around, smaller is often faster too.",
    },
    {
      type: 'analogy',
      content: {
        simple: "It is like rounding prices to the nearest ten rupees. The total is nearly right and the list is much quicker to read. But if one item costs a lakh and you choose your rounding to suit it, all the small things become zero.",
        dev: "Think of saving a photo with fewer colours. With one palette for the whole picture, a single bright lamp uses up the range and the shadows turn to mush. With a palette per tile, only the tile with the lamp suffers.",
        interview: "Frame it as a bandwidth problem. At batch size one, a GPU can produce at most memory bandwidth divided by model size tokens per second. Halving the bytes nearly doubles that ceiling.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It is the reason a model that needed a data centre can run on a laptop.",
        dev: "A 7 billion parameter model takes 14 GB at 16 bits, 7 at 8 bits and about 3.5 at 4. That is the difference between renting a large card and using the one you have. No training data is needed, and you can go back.",
        interview: "An H100 reads about 3.35 terabytes per second. For a 14 GB model that caps a single user at around 240 tokens per second, whatever the compute. That one division explains why quantization speeds up decoding.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Pick a step size, then replace every number with the nearest step. The step has to be large enough to reach the biggest number, which is a problem when one number is far bigger than the rest. So numbers are handled in small groups, each with its own step.",
        dev: "The basic version is two lines:\n\n```\nscale = max(abs(w)) / (2 ** (bits - 1) - 1)\nstored = round(w / scale)      # read back as stored * scale\n```\n\nBetter methods choose what to protect. GPTQ rounds one layer at a time and adjusts the remaining weights to make up for the error. AWQ looks at which channels carry large activations and scales those up before rounding.",
        interview: "Separate weights from activations. Weight-only methods help decoding, which is limited by bandwidth. To speed up prefill, which is limited by compute, activations must be quantized too, and those have stubborn outlier channels. SmoothQuant moves the difficulty into the weights. LLM.int8() keeps the outlier channels in 16 bits.\n\nQuantization-aware training does better at very low precision but costs a training run.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "The demo has sixteen numbers, one of them large. At 4 bits with one step size, nine of the sixteen become zero. Give every four numbers their own step and only one does.",
        dev: "Say you have a 24 GB card and must choose between a 13B model at 8 bits and a 30B at 4 bits. Both fit. On general questions the larger one often wins. On code or arithmetic it might not. The only way to know is to run your own test set on both.",
        interview: "Quantize or distil? Quantize first: same model, no data, reversible, often two to four times faster at decoding. Distil when the task is narrow and you need more than that. It trains a new, smaller model on the large one's answers, so you inherit a training pipeline. They stack: distil, then quantize the student.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Four bits does not mean a quarter as clever. Most of what the model does survives. What suffers first tends to be exact work: arithmetic, code, less common languages.",
        dev: "Smaller is not automatically faster. The speed comes from kernels that work on the packed numbers directly. If the software unpacks to 16 bits first, you may save memory and lose time.",
        interview: "Perplexity can look untouched while a real task gets worse. Report results on the task. And do not call distillation or pruning quantization: one makes a new model, the other removes parts, this one keeps every weight and writes it down more coarsely.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Rounding is cheap. Look after the big numbers and the rest mostly looks after itself.",
        dev: "Start at 8 bits, which is close to free. Try 4 with an established method, and run your own evaluation before you ship it.",
        interview: "Bytes moved per token set the decoding speed. Outliers set the quality. Everything in the zoo of methods is a different answer to the second.",
      },
    },
    {
      type: 'deeperDive',
      content: "The GPTQ and AWQ papers are readable once you know what problem they solve. Databricks' article measures what matters when serving, including the parts quantization does not help.",
      links: [
        { label: "AWQ: activation-aware weight quantization", url: 'https://arxiv.org/abs/2306.00978' },
        { label: "GPTQ", url: 'https://arxiv.org/abs/2210.17323' },
        { label: "Databricks: LLM inference performance engineering", url: 'https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices' },
      ],
    },
  ],
};

export default smallerNumbers;
