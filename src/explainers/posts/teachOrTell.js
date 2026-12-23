const teachOrTell = {
  slug: 'fine-tuning-and-lora',
  title: "Teach the Model or Hand It the Page",
  promise: "Fine-tuning changes how a model behaves. Looking things up changes what it knows. Mixing up the two is an expensive mistake.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'LoraLab',
  sections: [
    {
      type: 'what',
      content: "When a model does not do what you want, there are three levers. You can ask differently, which is prompting. You can give it the right text to read, which is retrieval. Or you can train it further, which is fine-tuning. LoRA is a way of fine-tuning that leaves the original model alone and trains a small add-on.",
    },
    {
      type: 'analogy',
      content: {
        simple: "You hire someone. Prompting is explaining the task. Retrieval is giving them the company handbook. Fine-tuning is sending them on a course. You would never send someone on a course to learn this month's price list. You would hand them the list.",
        dev: "Weights are compiled code and context is configuration. You do not recompile to change a setting. LoRA is closer to a patch file: small, stored on its own, applied on top, easy to take off.",
        interview: "Say the decision first: facts go in the context, behaviour goes in the weights. Then give LoRA as the cheap way to do the second, with its cost.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Training sounds like the serious option, so people reach for it first. It is slow, it goes out of date, and it is often the wrong tool.",
        dev: "Facts change. A search index can be updated in minutes, a fine-tune needs a new training run. With retrieval you also get sources to show, and you can filter by who is asking. Weights cannot do either.",
        interview: "Fine-tuning on facts can make things worse. The model picks up the confident tone of the examples faster than their content, so you get fluent answers that are wrong in a new way.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "A normal fine-tune adjusts every number in the model. LoRA freezes them all and adds two thin tables beside each large one. Only the thin tables learn. When you are done, you can keep them as a small file or fold them into the model.",
        dev: "For a weight matrix W, LoRA learns a correction that is the product of two narrow matrices:\n\n```\nW' = W + (alpha / r) * B @ A\n# W: 4096 x 4096 = 16.8M numbers, frozen\n# A: r x 4096, B: 4096 x r\n# r = 8 -> 65,536 trained, 0.39%\n```\n\nB starts at zero, so training begins from exactly the model you had. Merged into W it adds no time when running. Kept separate, one base model can serve many adapters.",
        interview: "Memory is the practical gain. Full fine-tuning with Adam in mixed precision needs roughly 16 bytes per parameter: weights, gradients, a full-precision copy and two running averages. For 8 billion parameters that is about 128 GB before activations. A frozen base needs 2 bytes each, or about half a byte in 4 bits, which is QLoRA.\n\nThe bet is that the change a task needs has low rank. Often it does. When it does not, LoRA falls short of a full fine-tune.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, training all of an 8 billion number model needs about 128 GB. With a LoRA it is about 17. With the base squeezed to 4 bits, about 5. That last one fits on a gaming card.",
        dev: "\"Our support bot should know our docs and always reply in our format.\" That is two problems. The docs go into retrieval. The format goes into the prompt, and only if it still slips after honest effort, into a small fine-tune on a few hundred good examples.",
        interview: "Compare them on forgetting. A 2024 study trained both ways on code and maths. In its standard settings LoRA learned noticeably less than full fine-tuning, and kept more of the model's other abilities. So the choice depends on how far your task is from what the model already does.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "\"Train it on our documents so it knows them\" is the most common request and nearly always the wrong plan. Give it the documents to read.",
        dev: "LoRA does not slow the model down, once merged. It also does not need less data. A few hundred clean, varied examples in exactly the format you will use beat a hundred thousand scraped ones.",
        interview: "Fine-tuning before you have an evaluation set is unfalsifiable. You will see it get better at what you trained and miss what it got worse at. Run a general set as well as the target one.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Tell it, show it, and only then teach it. Most projects never need the third step.",
        dev: "Prompt first, with an evaluation set. Retrieval for anything that changes or needs a source. LoRA when the remaining failures are about manner, not knowledge.",
        interview: "Facts in the context, behaviour in the weights. r times (inputs plus outputs) trainable numbers per matrix. Learns less, forgets less.",
      },
    },
    {
      type: 'deeperDive',
      content: "The original LoRA paper is short and clear. Sebastian Raschka's notes come from running hundreds of experiments and answer the practical questions: which rank, which layers, how many epochs.",
      links: [
        { label: "LoRA (Hu et al., 2021)", url: 'https://arxiv.org/abs/2106.09685' },
        { label: "LoRA Learns Less and Forgets Less", url: 'https://arxiv.org/abs/2405.09673' },
        { label: "Raschka: practical tips for finetuning with LoRA", url: 'https://magazine.sebastianraschka.com/p/practical-tips-for-finetuning-llms' },
      ],
    },
  ],
};

export default teachOrTell;
