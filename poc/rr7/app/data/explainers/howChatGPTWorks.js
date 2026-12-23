const howChatGPTWorks = {
  slug: 'how-chatgpt-works',
  title: 'How ChatGPT Works',
  promise: 'ChatGPT is a very convincing autocomplete engine. Here is the machinery behind it.',
  category: 'ai',
  readingTime: 5,
  publishedAt: '2026-06-01',
  featured: true,
  premium: false,
  interactiveId: 'TokenPipeline',
  sections: [
    {
      type: 'what',
      content: 'ChatGPT is a large language model: a neural network trained on an enormous amount of text. It does not store facts in a database. It stores patterns in billions of numerical weights, and when you ask it something, it uses those patterns to predict what a helpful response would look like, one token at a time.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Imagine the world\'s most well-read autocomplete. Your phone suggests the next word based on what you have typed. ChatGPT does the same thing, except it was trained on most of the internet and thousands of books, so its suggestions sound like a thoughtful person wrote them.',
        dev: 'It is a transformer-based autoregressive language model. At each step, it takes the entire conversation so far as input tokens, runs them through attention layers that compute relationships between tokens, and outputs a probability distribution over the next token. It samples from that distribution and appends the token, then repeats until it generates a stop token or hits the context limit.',
        interview: 'ChatGPT is a decoder-only transformer trained with next-token prediction on a large text corpus, then fine-tuned with RLHF (Reinforcement Learning from Human Feedback) to align outputs with human preferences. It generates responses autoregressively: token by token, conditioning each output on all previous context. It does not retrieve information from a database; it approximates the distribution of helpful responses from training data.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Because it changes what computers can do. For decades, computers required you to learn their language: commands, syntax, menus. ChatGPT lets the computer meet you where you are. You describe what you want in plain English, and it responds usefully. That is a shift in human-computer interaction as big as the graphical interface was.',
        dev: 'It fundamentally changes the shape of programming work. Tasks that required writing 50 lines of boilerplate now take a sentence. Tasks that required knowing an obscure library API take a question. The bottleneck shifts from typing and syntax to judgment about what to build and whether the output is correct. Every developer who ignores this shift is choosing to be slower than they could be.',
        interview: 'Large language models represent a paradigm shift from rule-based systems to statistical approximation of human reasoning. Their practical impact includes zero-shot generalization (solving tasks without task-specific training data), code synthesis, and natural language interfaces for previously programmatic systems. The core engineering challenge is not generation quality but reliability: hallucination, context window limitations, and the absence of a ground-truth verification mechanism.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'First, your text gets broken into small pieces called tokens. "ChatGPT" might be one token; "unbelievable" might be two. These tokens become numbers. The numbers flow through a huge network of layers, where each layer asks: "Given all the context I have seen, which patterns matter right now?" The final layer turns those patterns into a list of every word it knows, each with a probability. The model picks from the top of that list, adds the word to the conversation, and does it all again for the next word.',
        dev: 'The architecture is a transformer decoder stack. Input tokens are embedded into high-dimensional vectors. Self-attention layers at each depth compute query-key-value products to create weighted combinations of all token representations in context. The resulting vectors pass through feed-forward sub-layers with non-linear activations. After N layers (96 in GPT-4), a linear projection plus softmax produces the vocabulary distribution. GPT-4 has roughly a trillion parameters. The context window (how much text it can hold at once) is typically 8k-128k tokens depending on the model variant. At inference time, previous tokens are cached (KV cache) to avoid recomputing attention over the full context on every step.',
        interview: 'The transformer architecture uses scaled dot-product attention: Attention(Q,K,V) = softmax(QK^T / sqrt(d_k)) * V. Multi-head attention allows attending to different aspects of the context simultaneously. GPT models are decoder-only (no encoder cross-attention), using causal masking so each token only attends to previous tokens. Training objective is cross-entropy on next-token prediction across a large corpus. RLHF adds a reward model trained on human preference data, then uses PPO to shift the base model distribution toward higher-reward responses. Key engineering constraints: memory scales quadratically with sequence length in standard attention (addressed by FlashAttention, sparse attention variants).',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'You ask: "What is a good name for a bakery that specializes in sourdough?" ChatGPT has seen millions of bakery names, naming conventions, and the word "sourdough" in thousands of contexts. It predicts that a useful response lists creative names with a brief explanation of each. It does not look this up. It reconstructs what a helpful answer looks like based on patterns it absorbed during training.',
        dev: 'You paste a 200-line function and ask: "What edge cases does this function miss?" The model tokenizes the code, and the attention heads learn to correlate variable names across lines, function signatures with their bodies, conditional branches with their assumptions. It has been fine-tuned on code review examples, so it knows the shape of a useful "missing edge cases" response. The answer is not retrieved. It is generated from the learned distribution of good code reviews.',
        interview: 'A developer asks the model to generate a SQL query from a natural language description. The model maps the NL description to SQL syntax patterns learned from training data containing both NL and SQL examples. This is few-shot in-context learning or zero-shot generalization depending on whether examples are provided in the prompt. The model\'s probability distribution over SQL tokens is conditioned on the full prompt context, allowing it to maintain identifier consistency (correct table and column names) throughout the generated query.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The most common confusion: people think ChatGPT looks things up. It does not. It has no internet connection during a conversation (unless a tool is explicitly enabled). Everything it says comes from patterns learned during training, which ended at a fixed date. When it "knows" that Paris is the capital of France, it is not checking a database. It is predicting the token "Paris" because that token almost always follows "capital of France is" in the text it trained on. This also explains why it sometimes confidently says wrong things: the wrong pattern was common enough in training data.',
        dev: 'Two confusions trip up developers: (1) Confusing temperature with accuracy. Temperature is a sampling parameter that controls randomness in token selection. Temperature 0 makes the model always pick the highest-probability token (deterministic, but not more accurate). Higher temperatures increase diversity at the cost of coherence. (2) Thinking more context always helps. Context is useful up to the attention window. Beyond that, models lose track. More critically, irrelevant context in the prompt dilutes the signal and can degrade performance. Prompt engineering is about signal density, not volume.',
        interview: 'Common misconceptions in technical interviews: (1) Equating "training data memorization" with "knowledge". LLMs do not store training examples verbatim (mostly). They compress statistical patterns into weight matrices. Verbatim memorization occurs primarily for frequently repeated sequences. (2) Assuming RLHF eliminates hallucination. RLHF shifts the output distribution toward human-preferred responses but does not add a grounding mechanism. The model still generates tokens probabilistically with no access to ground truth. (3) Conflating context window with memory. Context window is the fixed computational horizon for a single forward pass. There is no persistent memory across sessions in the base architecture.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'ChatGPT is not magic and it is not a database. It is a pattern-matching machine that has absorbed an enormous amount of human text and learned to continue that text in useful ways. It is impressive because the patterns in text encode an enormous amount of human knowledge and reasoning style. It fails when you need current information, precise facts, or reliable calculations because those require the very things it lacks: a connection to the world and a way to verify what it generates.',
        dev: 'ChatGPT is a stochastic text generator with a prior distribution heavily shaped by human-preference fine-tuning. Use it for drafting, not for authoritative answers. The correct mental model: treat every output as a plausible-sounding first draft from a very fast intern who read everything but has never actually verified anything. Your job is to review the diff, not blindly accept the PR.',
        interview: 'The key insight: LLMs model the conditional distribution P(next token | context), trained to maximize likelihood over human text. RLHF shifts this toward P(preferred response | prompt). They are powerful pattern matchers that generalize across domains but lack grounding, persistent memory, or formal reasoning guarantees. Their practical utility comes from the breadth of patterns encoded during training, not from novel reasoning. Their failure modes (hallucination, context sensitivity, adversarial brittleness) follow directly from this statistical nature.',
      },
    },
    {
      type: 'deeperDive',
      content: 'The transformer architecture that powers ChatGPT was introduced in the 2017 paper "Attention Is All You Need" by Vaswani et al. GPT stands for Generative Pre-trained Transformer. The "pre-trained" part refers to training on a large text corpus first (self-supervised, predicting next tokens), then fine-tuning on specific tasks. This two-stage approach is why the models generalize so broadly: the pre-training captures general language patterns; the fine-tuning specializes the output style. RLHF (Reinforcement Learning from Human Feedback) is the third stage used to align the model with human values and conversation style. The InstructGPT paper (2022) describes this process in detail. For a deeper technical dive, the annotated GPT-2 by Andrej Karpathy is the best starting point for developers: it implements a minimal GPT from scratch with detailed commentary.',
      links: [
        { label: 'Attention Is All You Need (2017)', url: 'https://arxiv.org/abs/1706.03762' },
        { label: 'InstructGPT paper (RLHF)', url: 'https://arxiv.org/abs/2203.02155' },
      ],
    },
  ],
};

export default howChatGPTWorks;
