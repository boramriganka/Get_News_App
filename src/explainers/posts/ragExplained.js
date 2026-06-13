const ragExplained = {
  slug: 'rag-retrieval-augmented-generation',
  title: 'RAG: Retrieval-Augmented Generation',
  promise: 'Language models hallucinate because they work from memory. RAG gives them a reference book to consult first.',
  category: 'ai',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'RAGDemo',
  sections: [
    {
      type: 'what',
      content: 'Retrieval-Augmented Generation (RAG) is a pattern for making AI answers more accurate. Instead of asking a language model to answer from its training data alone, you first search a knowledge base for relevant documents, then give those documents to the model as context. The model synthesizes the retrieved content into an answer. The key shift: the model is reading, not remembering.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Imagine two versions of a quiz contestant. The first answers from pure memory: impressive when they know the topic, but they sometimes invent plausible-sounding wrong answers when they do not. The second version is allowed to consult a reference book before answering: slower, but their answers are grounded in what the book actually says. RAG is the second version. The model still writes the answer, but it consults retrieved documents first instead of relying purely on training memory.',
        dev: 'Think of it as a query-time injection of external context. The pipeline: embed the query -> similarity search over a vector database of pre-embedded documents -> fetch top-k documents -> concatenate documents into the LLM context -> generate response conditioned on both the query and retrieved documents. The model cannot fabricate facts that contradict clearly stated context (mostly). The quality of retrieval directly determines the ceiling of answer quality.',
        interview: 'RAG is a conditioning strategy. Rather than relying solely on parametric knowledge (information stored in model weights), RAG conditions generation on non-parametric, dynamic knowledge (retrieved documents). This decouples world knowledge from model parameters, enabling: (1) knowledge updates without retraining, (2) attribution through source linking, (3) constrained generation with lower hallucination rates for facts explicitly present in retrieved context.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Language models freeze their knowledge at training time. A model trained in early 2024 knows nothing about events in late 2024. And even within its training period, it can confidently confuse details, because its knowledge is patterns in text, not facts in a verified database. RAG solves both problems: you can give the model current documents at query time, and you can see exactly which documents it used, making the answer auditable.',
        dev: 'For production applications, RAG is often more practical than fine-tuning. Fine-tuning requires data, compute, and a new model deployment for every knowledge update. RAG requires updating a vector store. Retrieval quality is tunable independently of the language model. And for regulated domains (legal, medical, financial), having a clear chain from answer to source document is often a compliance requirement that RAG enables and fine-tuning alone does not.',
        interview: 'RAG addresses the parametric knowledge bottleneck. Model weights encode knowledge implicitly in billions of parameters, making it expensive to update and difficult to attribute. RAG externalizes knowledge into a searchable corpus, updating without retraining. Hybrid approaches (RAG + fine-tuning) combine the benefits: fine-tuning for style and task specialization, RAG for factual grounding. Key research area: improving retrieval quality for multi-hop queries that require combining information across multiple documents.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'Step 1: prepare your knowledge base. You take all your documents, split them into chunks, and convert each chunk into a list of numbers called an embedding. These numbers capture what the chunk is "about" mathematically. Step 2: when a user asks a question, you convert the question into the same kind of number list. Step 3: you find the chunks whose number lists are most similar to the question\'s number list. These are the relevant documents. Step 4: you give the model the question plus the relevant documents and say "answer the question using this context."',
        dev: 'The embedding step uses a separate embedding model (not the same as the LLM). Common choices: OpenAI text-embedding-3, Cohere Embed, or open-source alternatives like all-MiniLM or bge-large. These models are trained to map semantically similar texts to nearby vectors. Similarity search uses cosine similarity or dot product over the embedding space, often implemented with FAISS, Pinecone, Weaviate, or pgvector. Chunking strategy is critical: too small loses context, too large dilutes relevance. Typical chunk sizes: 256-512 tokens with 10-20% overlap.',
        interview: 'Key architectural decisions in RAG: (1) Chunking granularity and overlap strategy affect recall-precision trade-off. Hierarchical chunking (sentences within paragraphs within documents) enables multi-granularity retrieval. (2) Embedding model selection affects domain coverage. (3) Retrieval strategy: sparse (BM25), dense (embedding), or hybrid with reciprocal rank fusion. (4) Reranking: a cross-encoder model reranks top-k candidates for higher precision (computationally expensive but improves quality). (5) Context window management: retrieved documents compete with conversation history for context budget.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'Try the demo above. Ask "How do React hooks work?" and watch the knowledge base search in real time. The documents about React get high similarity scores. The documents about CSS or TypeScript score low. The answer is assembled from the retrieved documents, not from the model\'s memory of React documentation. You can see exactly where the answer came from.',
        dev: 'A real-world example: a customer support chatbot for a SaaS product. Without RAG, the model answers from its training data (which knows nothing about your specific product). With RAG, every question first retrieves chunks from your product docs, changelog, and FAQ. The model synthesizes those into an answer. When the docs are updated, the vector store is re-indexed and the chatbot immediately knows about the changes, no model retraining required.',
        interview: 'Evaluation of RAG systems requires measuring both retrieval and generation quality separately. Retrieval metrics: recall@k (fraction of relevant documents in top-k), MRR (mean reciprocal rank), NDCG. Generation metrics: RAGAS (faithfulness to context, answer relevance, context recall, context precision), human evaluation. Faithfulness is particularly important: does the generated answer stay within the bounds of what the retrieved context actually says? High faithfulness with adequate context coverage is the target. Hallucination typically occurs when relevant context is not retrieved (retrieval failure, not generation failure).',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'RAG does not eliminate hallucination completely. It reduces it for facts that are present in your knowledge base. If the relevant document was not retrieved (because the question was phrased unusually or the document was not in the knowledge base), the model falls back on its training memory and may hallucinate. Also: RAG does not make the model smarter. It makes the model\'s context more accurate. A model that reasons poorly will still reason poorly, even with good retrieved context.',
        dev: 'The common failure mode: retrieval success does not guarantee a good answer. If the retrieved chunks contain the right facts but the model cannot locate them within a long context, the answer degrades. This is the "lost in the middle" problem: language models attend more strongly to the beginning and end of their context window. Strategies: rerank chunks by relevance before insertion, place most relevant chunks at the start, use smaller context windows with higher-quality retrieval.',
        interview: 'RAG failure modes decompose into retrieval failures and generation failures. Retrieval failures: (1) semantic mismatch between query and document (embedding space misalignment), (2) concept expressed differently in query vs document, (3) required information spread across multiple documents requiring multi-hop reasoning. Generation failures: (1) faithfulness violations where model introduces information not in context, (2) relevance failures where model does not use retrieved context, (3) refusal or hallucinated additions when context is insufficient. Evaluating and addressing these separately is key to production system improvement.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'RAG is what makes AI useful for real knowledge work. Instead of asking the model to remember everything and hope it is right, you give it a reference to consult. The model reads the reference and writes the answer. This approach produces answers that are more accurate, more traceable, and updatable without retraining the model. It is why most serious AI applications use RAG rather than a raw language model.',
        dev: 'RAG is now a standard pattern in production AI systems. If you are building anything that requires factual accuracy about a specific domain, your own data, or recent events, RAG is almost certainly part of the answer. The implementation complexity is manageable: a vector database, an embedding model, and a prompt that injects retrieved context. The hard parts are chunking strategy, retrieval quality, and evaluation.',
        interview: 'RAG represents a shift from closed-book to open-book AI systems. It decouples world knowledge from model parameters, enabling knowledge updates, source attribution, and constrained generation. The design principle: treat the LLM as a reasoning and synthesis engine, not a knowledge store. Pair it with explicit knowledge retrieval for factual grounding. This decomposition is also more debuggable: retrieval failures and generation failures are separately identifiable and fixable.',
      },
    },
    {
      type: 'deeperDive',
      content: 'The original RAG paper ("Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks") by Lewis et al. (2020) introduced the concept. LangChain and LlamaIndex are the dominant open-source frameworks for building RAG pipelines. The RAGAS framework provides automated evaluation metrics for RAG quality. For production deployments, Pinecone, Weaviate, and pgvector are common vector store choices with different trade-offs for scale, simplicity, and existing infrastructure compatibility.',
      links: [
        { label: 'RAG paper (Lewis et al., 2020)', url: 'https://arxiv.org/abs/2005.11401' },
        { label: 'RAGAS evaluation framework', url: 'https://docs.ragas.io' },
      ],
    },
  ],
};

export default ragExplained;
