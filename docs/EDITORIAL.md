# Editorial notes

An explainer goes live by being added to `src/explainers/index.js`. Being
finished is not enough. Before publishing, check that:

- the facts hold today, including versions, thresholds and numbers
- each depth says something different, and "New to me" needs no other article
- the example is one a reader can follow or try
- if the idea can be operated, there is a demo that really runs it
- it does not repeat a piece that is already up
- every internal link leads to a published piece (there is a test)

Titles say what the piece explains. No promises, no "ultimate", no "actually".
Slugs never change once published.

## Held back

These are in `src/explainers/posts/` but not listed on the site.

| File | Why |
| --- | --- |
| `esmVsCommonjs.js` | Its main argument is out of date. It says CommonJS cannot `require()` an ES module, but Node 20.19 and 22.12 onwards allow it for modules without top-level await. It also says CommonJS hands you a copy of a value (it hands you the same object), and that `__dirname` has no ES module equivalent (`import.meta.dirname`). Needs rewriting, not patching. |
| `howLlmsAreTrained.js` | Accurate up to about 2023. It stops at RLHF and DPO and leaves out reinforcement learning on checkable answers, which is how current reasoning models are trained. There is also no honest demo yet: showing canned replies from imaginary checkpoints would be pretending. |
| `vectorEmbeddings.js` | Sound, but half of it repeats the retrieval piece, and the "New to me" text assumes you know what a vector is. The demo it needs is a real set of embeddings to explore, not invented coordinates. |
