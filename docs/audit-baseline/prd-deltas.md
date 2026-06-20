# PRD ⇄ Repository Deltas

Per the Phase 0 instruction "do not make assumptions when the repository differs
from the PRD; document the difference." These are the points where the actual
codebase diverges from what the implementation guide assumes. None of these are
blockers; they are corrections to carry into each phase.

## 1. Route taxonomy differs from the PRD

| PRD assumes | Repository actually has |
|---|---|
| Separate marketing homepage at `/` | `/` **is** the Explainers home (`ExplainHome`) |
| `/explainers` list route | No `/explainers`; list lives at `/` |
| Library under `/library/{saved,read-later,history,notes}` | Lives under **`/news/{saved,queue,history,notes}`** |
| Read-later at `/library/read-later` | `/news/queue` ("queue") |
| `/news/publication/:id` route | **Does not exist** |
| `/search` top-level | `/news/search` (top-level `/search` only redirects) |
| `/studio/*` to be created | **Already exists** (the "Tech Radar" feature; `/radar/*` already 301s in-app to `/studio/*`) |

Implication: the PRD's `vercel.json` redirect list (`/saved`→`/library/saved`,
`/queue`→`/library/read-later`, etc.) targets routes that don't exist. The real
redirect need is legacy → `/news/*` and `/radar/*`→`/studio/*`, which are **already
implemented client-side** and just need to become server 301/308 (see delta 3).

## 2. Storage keys differ (see `storage-inventory.md`)

PRD §0.6 lists `readQueue`, `readingHistory`, `notes`, etc. Real keys are
namespaced: `journal_read_queue`, `journal_read_history`, `journal_notes`, …
plus `journal_bookmarks`, `journal_reader_mode`, and two demo-local keys.
The PRD's inventory table should be replaced by `storage-inventory.md`.

## 3. Redirects are client-side, not server 301/308

PRD §11.4 requires HTTP 301/308. Today both `vercel.json` and `netlify.toml`
rewrite everything to `/index.html` (SPA), and all legacy redirects are React
Router `<Navigate replace>` (HTTP 200 + JS). This is a real, open gap — but the
**redirect mapping already exists in `routes.js`** and can be lifted into host
config wholesale.

## 4. Fonts are already loaded from Google CDN, and Inter is already in use

PRD §1.8 frames Inter as a *conditional* addition pending visual testing and
assumes self-hosting is the starting point. Reality: `public/index.html` loads
Fraunces + Newsreader + **Inter** + JetBrains Mono from `fonts.googleapis.com`
(render-blocking), and `Inter` is the active `--font-sans`. So "remove Inter to
save a request" is a *regression-risk* decision, not a greenfield one — it would
change the current look. Decide deliberately in Phase 1.

## 5. Some PRD §13.1 accessibility "violations" are already fixed

`Header` already has `aria-expanded`, icon `aria-label`s, and dialog semantics;
`ToastStack` already has `role`/`aria-live`. The genuinely open a11y items are:
no skip link / `#main-content`, no `:focus-visible` ring, `alt={article.title}`
on cards, `BiasLabel` still on cards, and no `<article>` landmark on
`ArticleDetail`. See `accessibility-static.md`.

## 6. Semantic design tokens do not exist yet

`Themes.js` has only base primitives. None of the PRD's semantic tokens
(`paper`, `ink`, `textMuted`, `headerBg`, `focus`, `success`, `warning`,
`danger`, …) nor `breakpoints.js` exist. Phase 1 is genuinely greenfield here.

## 7. Content inventory drift

10 explainer post files and 6 interactive components exist on disk but are **not
registered** in their index files (see `route-manifest.md`). Confirm intent:
drafts to publish, or dead code to remove. Affects bundle weight either way.

## 8. State management is legacy Redux, not RTK slices

Despite `@reduxjs/toolkit` being a dependency, the store uses
`legacy_createStore` with hand-written reducers + thunk and a `store.subscribe`
persistence layer. The PRD's slice file references (`contextFeedbackSlice`,
`followSlice`) assume RTK `createSlice`. New slices can use RTK, but they will sit
beside a legacy root reducer, not a `configureStore` setup. Plan the seam.

## 9. Tooling not yet present (expected — these are later-phase)

No `web-vitals`, no Lighthouse CI config, no `.github/workflows/quality.yml`, no
axe in deps, no `robots.txt`/`sitemap.xml`, no JSON-LD, no self-hosted fonts, no
`docs/SERVICE_WORKER_DESIGN.md`. `src/serviceWorker.js` exists but is
**unregistered** (`index.js` calls `serviceWorker.unregister()`) — matches PRD
intent (keep SW off until designed).

## 10. Build environment mismatch

Container Node is `v22`; `.nvmrc` pins `16`; `netlify.toml` pins `20`. Align these
before CI work (PRD §14) to avoid environment-specific build differences.
