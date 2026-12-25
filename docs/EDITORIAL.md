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

## Full guides

Guides live as plain text in `content/guides/`. `npm run build:guides` turns them
into the modules the site reads, and every build runs it. The format is described
at the top of `scripts/build-guides.mjs`. A test holds each chapter to the same
shape: a question first, the whole explanation, something to do, where people
slip, what to say in an interview, and at least two recall cards.

Search terms and "read this first" live in `src/explainers/discover.js`. When a
piece is added, give the technical words people type a place to lead to.

Do not name the people who wrote the material behind a piece. Titles and links to
the originals stay.

## Stories

A story (`kind: 'story'`, in `src/explainers/stories/`) is a page of its own:
scenes with at most about a hundred words before something to touch or look at,
and the engineering folded underneath. What it tells about real work has to have happened. A
made-up example is fine if its people are plainly made up and what runs on the
page is real (`guestList.js` and its `sync.js`, `kiteDay.js` and its `board.js`).
A scene is a moving picture first and words second: the reader should get the
point by touching it, before reading what is under it. Longer explanations go
into `under`, and further ones into `more`.
Where a piece can run the real code, it does: `stories/engine` holds files taken
unchanged from Dear Memory.

## Working from notes

Study notes tell us what is worth explaining. They are not a draft. Use our own
example, our own demo and our own numbers, link to official documentation, and
check that no phrases came across before publishing.

## Papers and write-ups

Pieces with `kind: 'paper'` describe other people's work. They have their own
headings, and a test checks for a source, a link to the original and a section on
what to doubt. Rules for them:

- check every number against the original, or leave it out
- say who measured it, and whether they say how
- say what the piece does not show

Checked on 2026-12-23: Anthropic's two posts were read directly. For Meta, Uber,
DoorDash, LinkedIn, FrugalGPT and YouTube the originals could not be opened from
the build environment, so figures were checked against search extracts of the
originals and independent summaries. Worth a second look by someone who can open
them.

## Held back

These are in `src/explainers/posts/` but not listed on the site.

| File | Why |
| --- | --- |
| `esmVsCommonjs.js` | Its main argument is out of date. It says CommonJS cannot `require()` an ES module, but Node 20.19 and 22.12 onwards allow it for modules without top-level await. It also says CommonJS hands you a copy of a value (it hands you the same object), and that `__dirname` has no ES module equivalent (`import.meta.dirname`). Needs rewriting, not patching. |
| `howLlmsAreTrained.js` | Accurate up to about 2023. It stops at RLHF and DPO and leaves out reinforcement learning on checkable answers, which is how current reasoning models are trained. There is also no honest demo yet: showing canned replies from imaginary checkpoints would be pretending. |
| `vectorEmbeddings.js` | Sound, but half of it repeats the retrieval piece, and the "New to me" text assumes you know what a vector is. The demo it needs is a real set of embeddings to explore, not invented coordinates. |
