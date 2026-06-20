# Route Manifest (actual)

Read from `src/routes.js`. The app is a single CRA SPA; every route below is
client-rendered into `<div id="root">` (see `rendering-seo.md`).

## Live application routes

| Path | Component | Notes |
|---|---|---|
| `/` | `ExplainHome` | **Homepage is the Explainers home** — there is no separate marketing homepage |
| `/explained/:slug` | `ExplainerPage` | Explainer article |
| `/topic/:categoryId` | `TopicPage` | Explainer category page |
| `/studio` | `RadarHome` | Internal "Tech Radar" studio; unlinked from main nav |
| `/studio/post/:id` | `RadarPostPage` | |
| `/studio/digest/:period` | `DigestPage` | |
| `/studio/queue` | `QueuePage` | |
| `/blog` | `BlogHome` | |
| `/blog/tag/:tag` | `TagPage` | |
| `/blog/:slug` | `BlogPost` | |
| `/about` | `About` | |
| `/news` | `NewsLayout` → `Main` (index) | News reader shell with nested routes |
| `/news/tech` | `Tech` | |
| `/news/category/:id` | `CategoryNews` | |
| `/news/search` | `SearchResults` | |
| `/news/saved` | `SavedArticles` | **Saved lives under `/news`, not `/library`** |
| `/news/queue` | `ReadQueuePage` | Read-later queue |
| `/news/settings` | `MuteSettingsPage` | |
| `/news/history` | `HistoryPage` | |
| `/news/notes` | `NotesPage` | |
| `/news/import` | `ImportPage` | |
| `/news/article/:id` | `ArticleDetail` | External story preview |

## Legacy redirects (client-side `<Navigate>`, NOT HTTP 301)

`/tech`, `/category/:id`, `/search`, `/saved`, `/queue`, `/article/:id`,
`/radar`, `/radar/post/:id`, `/radar/digest/:period`, `/radar/queue`
→ all redirect via React Router `<Navigate replace>` (HTTP 200 + JS).
The PRD (§11.4) requires these to be server 301/308. See `prd-deltas.md`.

## Real slugs to use for testing (do NOT invent slugs)

**Explainers** (`/explained/<slug>`) — 23 registered, e.g.:
- `how-chatgpt-works`
- `attention-and-transformers`
- `javascript-event-loop`
- `react-re-renders-visualized`
- `rag-retrieval-augmented-generation`

**Topics** (`/topic/<id>`): `ai`, `frontend`, `javascript`, `react`, `vue`, `tools`, `case-studies`

**Blog** (`/blog/<slug>`) — 7 essays, e.g.:
- `building-a-news-reader-i-actually-use`
- `what-awwwards-winners-actually-have-in-common`
- `guwahati-mornings`

**News**: `/news`, `/news/tech`, `/news/article/:id` (id is derived at runtime from
live NewsAPI results via `src/utils/articleId.js` — there are no static news slugs).

## Content inventory discrepancies (audit findings)

- **10 explainer post files exist but are NOT registered** in `src/explainers/index.js`
  (so they are dead code / unpublished, not routable):
  `browserRenderingPipeline`, `closuresAndScope`, `coreWebVitals`, `esmVsCommonjs`,
  `howLlmsAreTrained`, `mixtureOfExperts`, `reactReconciliationFiber`,
  `tokenizationDeepDive`, `vectorEmbeddings`, `vueReactivityInternals`.
  → 33 files on disk, 23 reachable. Confirm whether these are drafts or an indexing bug.
- **6 interactive components exist but are NOT registered** in
  `src/components/explainers/interactives/index.js` (`INTERACTIVES` map has 15 of 21):
  `ChecklistWidget`, `ContrastMeter`, `HeatmapGrid`, `ProbabilityBars`,
  `StepPlayer`, `TwoPaneCompare`.
  → PRD §12.3 says "15 demo components — already lazy"; that matches the **registered**
  count, but 6 more exist unused on disk.
