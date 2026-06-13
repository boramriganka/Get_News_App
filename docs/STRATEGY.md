# Strategic direction: a self-running engineering intelligence lab

This site is evolving from a static personal blog into a **self-updating public
engineering lab** that turns frontend, AI, and programming news into explainers,
checklists, interactive labs, and high-signal field notes.

It is not a news aggregator and it is not an AI content farm. It is an editorial
product with an automated research assistant underneath it.

---

## Two content modes

### 1. Evergreen (human-written, slow)

Long-form, manually curated work. This is the existing blog and it stays
human-first:

- Essays and case files (engineering, design, craft)
- Labs and interactive explainers
- React / Vue / JavaScript / TypeScript deep dives
- LLM and AI-paper breakdowns
- Frontend systems writing (browser internals, performance, design systems)

Evergreen content lives in `src/data/posts/*` and is rendered by the blog
(`/blog`, `/blog/:slug`) — linked from the menu and footer as the personal
section of the site. Nothing in the automation pipeline writes here.

### 2. Tech Radar (semi-automated, fast)

A signal engine that **fetches frequently but publishes selectively**. It
ingests public technical sources on a schedule, normalizes and clusters the
items, scores them against the site's identity, and turns the best clusters
into structured drafts. Humans approve everything except low-risk,
source-attributed signal notes and the daily digest.

Tech Radar is the site's homepage (`/`, with digests, posts, and the queue
under `/radar/*`) and is fed by the pipeline in `pipeline/`, scheduled by
`.github/workflows/tech-radar.yml`. The site itself is branded **Journal**;
primary navigation is Radar + News, with the personal blog one level down.

---

## The hard rule

**Do not auto-publish full AI articles every 20 minutes.** That is how a site
becomes low-value generated content.

- Fetching is cheap and frequent (every 20 minutes).
- Draft generation is hourly and capped.
- Auto-publishing is allowed only for short **signal notes** and the **daily
  briefing**, and only when they pass the safety gate (see below).
- Deep dives, explainers, paper breakdowns, and labs are always reviewed and
  published by a human.

---

## Pipeline (implemented in `pipeline/`)

1. **Ingestion** — every 20 minutes, fetch from safe, public sources:
   Hacker News (Algolia API), official engineering blog RSS/Atom feeds
   (React, Vue, Vercel, V8, Chrome, Mozilla, GitHub), GitHub release feeds
   (React, Vue, Vite, TypeScript, Node), and arXiv (cs.AI / cs.CL / cs.LG).
   The source registry is `src/radar/config.json`.

2. **Normalization** — every item becomes one schema:
   `id, title, source, url, author, publishedAt, summary, tags, rawSnippet,
   importanceScore, noveltyScore, sourceCredibility, clusterId, status`.

3. **Deduplication & clustering** — canonical-URL dedupe, then title-similarity
   clustering inside a 72-hour window, so one event never produces repeated
   summaries.

4. **Relevance scoring** — topics are weighted toward the site identity:
   React, Vue, JavaScript, TypeScript, browser internals, frontend
   performance, design systems, AI coding tools, LLMs, AI agents, AI papers,
   developer productivity, and web platform changes.

5. **Draft generation** — a deterministic template (the default, and what CI
   uses) or an optional **local** model via Ollama (`RADAR_LLM=ollama`) turns
   top clusters into **structured drafts**, never final unchecked truth.
   No paid model APIs anywhere — the whole stack is free public feeds, free
   CI on a public repo, and models that run on your own machine if you want
   them at all. Draft formats: signal note, daily technical briefing, deep
   breakdown, explainer, interactive lab idea, migration checklist, paper
   breakdown, "what changed and why it matters".

6. **Human approval** — drafts land in the editorial queue
   (`status: "needsReview"`, visible at `/radar/queue`) and are approved or
   rejected with `npm run radar:approve` / `npm run radar:reject`.

7. **Safe auto-publishing** — only signal notes and the daily briefing may
   auto-publish, and only when they: include source attribution, link to the
   originals, avoid copying source text, are clearly marked as generated, and
   contain no claims that need deep verification (risky-topic terms force
   review). The gate is `pipeline/lib/safety.mjs` and it fails closed.

8. **Schema-driven UI rendering** — the AI never generates React components.
   It outputs JSON that maps onto a fixed set of approved editorial blocks:
   summary, why-it-matters, developer-impact, checklist, sources, timeline,
   code, comparison table, architecture note, paper breakdown, interactive
   explainer. Unknown block types are not rendered. The registry is
   `src/components/radar/blocks/BlockRenderer.js`.

### Generated post schema

```json
{
  "type": "signal | briefing | deepDive | paperBreakdown | explainer | lab",
  "title": "...",
  "dek": "...",
  "sources": [{ "title": "...", "url": "...", "source": "..." }],
  "tags": [],
  "blocks": [
    { "type": "summary", "content": "..." },
    { "type": "whyItMatters", "items": [] },
    { "type": "developerImpact", "items": [] },
    { "type": "checklist", "items": [] },
    { "type": "sources", "items": [] }
  ],
  "status": "draft | needsReview | published | rejected",
  "generated": true
}
```

---

## Tech Radar UI (`/radar`)

- Latest fetched signals, grouped by story cluster
- Topic and source filters
- Importance score on every signal
- "Why this matters" summaries from published signal notes
- Daily digest (`/radar/digest/daily`) and weekly digest (`/radar/digest/weekly`)
- Editorial queue (`/radar/queue`) — public, clearly labeled as unreviewed
- Links out to deeper evergreen explainers

## AI Lab connection

When a signal touches LLMs, papers, agents, or model architecture, the UI
suggests a lab explainer (mapping in `src/radar/config.json` →
`labSuggestions`):

- attention / transformer papers → "Attention explained visually"
- RAG stories → "RAG playground"
- agent stories → "How AI agents use tools"
- React compiler / rendering stories → "React rendering model"
- Vue migration, Composition API, Webpack, and Vite stories link to the
  existing evergreen essays today.

Planned labs are shown as "planned" until they exist; suggestions never link
to pages that 404.

---

## Publication strategy

| Cadence            | Action                                            |
| ------------------ | ------------------------------------------------- |
| Every 20 minutes   | Fetch + normalize + cluster + score (no publishing) |
| Hourly             | Generate draft signal notes for top new clusters  |
| Daily              | Publish one daily briefing automatically if it passes the safety gate |
| Manual, after review | Deep articles, explainers, paper breakdowns     |
| Manual             | Interactive labs                                  |

Publishing is a git commit: the pipeline commits data to `main`, Vercel
redeploys, the site updates. The git history is the audit log of everything
the system ever published.

---

## The moat

Automation alone is not the moat. The moat is:

- fast signal detection
- clean technical explanation
- interactive UI
- strong frontend engineering judgment
- source-linked summaries
- reusable checklists
- evergreen explainers connected to live tech events

The pipeline exists to feed human judgment, not to replace it.
