# Phase 0 — Pre-implementation Audit (Consolidated)

**Project:** Journal (Get_News_App)
**Source of truth:** `docs/JOURNAL_UX_UI_IMPLEMENTATION_GUIDE_FINAL.md` (Phase 0)
**Branch:** `claude/website-ux-ui-prd-a03fp0`
**Captured:** 2026-06-20
**Scope:** Audit only — no production code modified.

This single document consolidates the full Phase 0 baseline. Per-topic copies of
each section also exist as standalone files in this directory; this file is the
canonical, self-contained record.

---

## 0. Environment limitation (must read)

This audit ran in a headless CI container with **no Chrome/Chromium installed**
(`google-chrome`, `chromium`, `lighthouse`, `axe-cli` all unavailable). Therefore
**lab Lighthouse and axe runtime scores were not produced in this pass.** Every
runtime measurement is specified below as a reproducible command (§9), and §8
holds the empty score tables to populate from a machine with a browser.

Everything determinable statically — routes, storage, bundle weight, rendering
model, font strategy, structured-data presence, and a code-level accessibility
review — **was** completed and is recorded here.

**Build provenance:** Node `v22.22.2` in container (`.nvmrc` pins `16`,
`netlify.toml` pins `20` — mismatch, see §10.10). `npm run build` exit `0`.
Total `build/` size 5.6 MB.

---

## 1. Executive summary

| Area | Headline finding |
|---|---|
| **Performance** | Single eager `main.js` = **414 kB gzipped (1.56 MB raw)** — the dominant risk |
| **Rendering** | Pure client-side SPA; built HTML is an empty `<div id="root">` shell |
| **SEO** | No JSON-LD, no robots.txt, no sitemap.xml, no canonicals, 1 static title for all routes |
| **Fonts** | Render-blocking Google Fonts CDN (4 families incl. Inter); 0 preloads |
| **Accessibility** | Some PRD-listed violations already fixed; real gaps: skip link, focus ring, `alt`, `BiasLabel`, `<article>` |
| **State** | Legacy Redux (`legacy_createStore`), not RTK `configureStore` |
| **Data** | Article-id stability is the linchpin for 4 datasets; two storage disciplines coexist |
| **Content** | 33 explainer files / 23 registered; 21 interactives / 15 registered (dead code) |

---

## 2. Route manifest (actual)

Read from `src/routes.js`. The app is a single CRA SPA; every route is
client-rendered into `<div id="root">`.

### Live application routes

| Path | Component | Notes |
|---|---|---|
| `/` | `ExplainHome` | **Homepage is the Explainers home** — no separate marketing homepage |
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
| `/news` | `NewsLayout` → `Main` | News reader shell with nested routes |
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

### Legacy redirects — client-side `<Navigate>`, NOT HTTP 301

`/tech`, `/category/:id`, `/search`, `/saved`, `/queue`, `/article/:id`,
`/radar`, `/radar/post/:id`, `/radar/digest/:period`, `/radar/queue`
→ all redirect via React Router `<Navigate replace>` (HTTP 200 + JS).
PRD §11.4 requires server 301/308. See §10.3.

### Real slugs to use for testing (do NOT invent slugs)

- **Explainers** `/explained/<slug>` (23 registered): `how-chatgpt-works`,
  `attention-and-transformers`, `javascript-event-loop`,
  `react-re-renders-visualized`, `rag-retrieval-augmented-generation`, …
- **Topics** `/topic/<id>`: `ai`, `frontend`, `javascript`, `react`, `vue`, `tools`, `case-studies`
- **Blog** `/blog/<slug>` (7 essays): `building-a-news-reader-i-actually-use`,
  `what-awwwards-winners-actually-have-in-common`, `guwahati-mornings`
- **News**: `/news`, `/news/tech`, `/news/article/:id` (id derived at runtime from
  live NewsAPI via `utils/articleId.js` — no static news slugs)

### Content inventory discrepancies

- **10 explainer post files exist but are NOT registered** in
  `src/explainers/index.js` (dead/unpublished): `browserRenderingPipeline`,
  `closuresAndScope`, `coreWebVitals`, `esmVsCommonjs`, `howLlmsAreTrained`,
  `mixtureOfExperts`, `reactReconciliationFiber`, `tokenizationDeepDive`,
  `vectorEmbeddings`, `vueReactivityInternals`. (33 on disk, 23 reachable.)
- **6 interactive components exist but are NOT registered** in
  `interactives/index.js` (`INTERACTIVES` has 15 of 21): `ChecklistWidget`,
  `ContrastMeter`, `HeatmapGrid`, `ProbabilityBars`, `StepPlayer`, `TwoPaneCompare`.

---

## 3. localStorage inventory (actual)

**Corrects the PRD §0.6 key names** (which used logical names like `readQueue`).

| Real key | Writer | Format | Versioned? | Notes |
|---|---|---|---|---|
| `journal_bookmarks` | `reducers/bookmarks_reducer.js` | array | **No** | Saved articles; `_id` backfilled by `store.js` |
| `journal_read_queue` | `store.js`, `readQueueSlice.js` | array | **No** | Read-later; `_id` backfilled |
| `journal_read_history` | `readingHistorySlice.js` | `{_version,data}` | Yes | |
| `journal_mute_filters` | `muteFiltersSlice.js` | `{_version,data}` | Yes | |
| `journal_notes` | `notesSlice.js` | `{_version,data}` | Yes | Article-linked |
| `journal_highlights` | `highlightsSlice.js` | `{_version,data}` | Yes | |
| `journal_user_prefs` | `userPrefsSlice.js` | `{_version,data}` | Yes | Sort/length prefs |
| `theme` | `useDarkMode.js` | string | No | Manual theme only |
| `journal_reader_mode` | `ExplainerPage.js` | string | No | Reader-mode toggle |
| `journal_vue_migration` | `VueMigration.js` | widget state | No | Demo-local |
| `journal_pr_checklist` | `PRChecklist.js` | widget state | No | Demo-local |

**Two disciplines coexist:** (1) versioned envelope (`createVersionedStorage`:
`{_version,data}`, debounced, `QuotaExceededError` → `journal:storage-quota-exceeded`
event surfaced by `StorageWarningBanner`, `migrate()` hook, `maxItems` trim); and
(2) hand-rolled plain arrays for `journal_bookmarks` / `journal_read_queue` (no
version, no quota handling).

**Existing migration:** `store.js` runs `migratePrePhase0LocalStorage()` at load,
idempotently adding a derived `_id` to bookmarks/queue items. Must not be broken.

**Net-new PRD slices** (`followSlice`, `contextFeedbackSlice`) do not exist yet —
no migration; design them versioned from day one.

---

## 4. Rendering model & SEO

### Client-only SPA (confirmed)

- `src/index.js` uses `createRoot(...).render(<App/>)` in `StrictMode`. No
  `hydrateRoot`, no server entry.
- Built `build/index.html` body is exactly `<div id="root"></div>` (saved as
  `built-index-shell.html`). **No initial content is server-rendered.**
- `vercel.json` rewrites `/(.*)` → `/index.html`; `netlify.toml` `/*` → `/index.html`
  status `200`. SPA fallback, not SSR.
- Consequence: every route returns the same empty shell to a crawler or no-JS client.

### Metadata / structured data / crawl files

| Item | State |
|---|---|
| Server-rendered content | ❌ none (empty `#root`) |
| Per-route `<title>` | ⚠️ only 3 components call `useDocumentTitle` |
| Per-route description | ❌ single static tag for all routes |
| Canonical tags | ❌ none anywhere |
| JSON-LD structured data | ❌ none in `src/` or `public/` |
| robots.txt | ❌ absent |
| sitemap.xml | ❌ absent |
| RSS / Atom | ✅ generated at build (`scripts/generate-rss.mjs`, 20 posts) |
| Self-hosted fonts | ❌ Google CDN, render-blocking |

### Fonts (render path)

Loaded from **Google Fonts CDN** via one blocking `<link>` in `public/index.html`
(Fraunces + Newsreader + **Inter** + JetBrains Mono, `display=swap`). `Inter` is
already the active `--font-sans`. **No `<link rel="preload">` for fonts.** A
render-blocking third-party stylesheet on the critical path is an LCP/FCP liability.

### Backend already present

`api/news.js`, `api/article.js`, `api/summarize.js`, `api/_helpers.js` are
serverless functions; news is proxied server-side with the API key kept private.
A first-party proxy pattern (relevant to PRD §4.4 icons, §12 images) already exists.

---

## 5. Bundle / JS payload

From `npm run build` (CRA / webpack 5, prod, exit 0).

| Artifact | Raw | Gzipped |
|---|---|---|
| **`main.[hash].js`** | **1.56 MB** | **414.18 kB** |
| Largest async chunk | 10.5 kB | 3.59 kB |
| Other chunks (each) | ≤ 8 kB | ≤ 2.8 kB |
| CSS bundle | none | none (CSS-in-JS → all in JS) |

**414 kB gzipped in a single eagerly-loaded bundle is the biggest performance
risk.** PRD targets (mobile Perf ≥ 95, TBT < 150 ms, LCP < 2.0 s) are not credible
against this on mid-tier mobile until split.

**Why it is large:**
1. **All editorial content is statically imported** into the entry graph
   (`src/explainers/index.js` imports all 23; blog posts statically imported). Raw
   source: `src/explainers` 512 KB, `src/data` 740 KB. Visiting `/news` still ships
   every explainer's prose.
2. **Material-UI** (`node_modules/@mui` 151 MB on disk) — imported via deep paths
   (0 barrel `from '@mui/material'`), so tree-shaking works, but still substantial.
3. **Two styling runtimes** shipped together: `styled-components` (app) +
   `@emotion` (MUI engine).
4. **No route-level code splitting** — the only `React.lazy` boundary is
   `interactives/index.js` (15 registered demos). Every route component is in `main.js`.

> `source-map-explorer` could not attribute the bundle here ("source map refers to
> generated column Infinity") — re-run `webpack-bundle-analyzer` in a browser env
> for an exact treemap. Composition above is derived from the import graph + dep sizes.

---

## 6. Accessibility (code-level review)

Runtime axe deferred (no Chrome). Re-verified PRD §13.1 against actual source:

| PRD claim | Actual state | Verdict |
|---|---|---|
| `Header` menu toggle missing `aria-expanded` | `Header.js:335` has `aria-expanded={showMenu}`; icon `aria-label`s; overlay `role="dialog" aria-modal` | ✅ **Already done** |
| `ToastStack` not announced | `ToastStack.js:93` `role="alert" aria-live="polite"` | ✅ Announced |
| `ArticleCard` alt policy | `ArticleCard.js:334` `alt={article.title}` — title copied into alt | ❌ **Real violation** (§4.3) |
| `BiasLabel` colour-only, no methodology | Rendered at `ArticleCard.js:341` | ❌ **Real** (§13.2) |
| Icon-only buttons missing labels | Header labelled; audit others at runtime | ⚠️ Partly done |
| `ArticleDetail` no `<article>` landmark | none found | ❌ **Open** |
| Search overlay dialog semantics | site-menu has them; verify `GlobalSearchResults` at runtime | ⚠️ Verify |

**Confirmed global gaps:**
- **No skip link, no `id="main-content"`** (`App.js` renders `<MainContent>` with no id). PRD §1.7 unstarted.
- **No `:focus-visible` ring** in `globalstyles.js`. PRD §1.7 unstarted.
- **`prefers-reduced-motion` partly honored** (globalstyles + scroll-reveal hooks); audit remaining animations.
- **Header is semi-transparent** (`Header.js:25` `background: ${theme.body}ee` + `backdrop-filter: blur`). Alpha on background colour (text stays opaque) — not the exact "opacity on element" defect, but move to opaque `headerBg` token in Phase 2.
- **No semantic tokens exist** — `Themes.js` has only base primitives; contrast ratios can only be measured after Phase 1 introduces `paper`/`ink`/`textMuted`/etc.

---

## 7. Data-migration risk register

| Key | Schema | Versioned? | Risk | Why |
|---|---|---|---|---|
| `journal_bookmarks` | array + `_id` | No | **High** | No envelope; `_id` derived — refactor can orphan saves |
| `journal_read_queue` | array + `_id` | No | **High** | Same; written from two places |
| `journal_notes` | `{_version,data}` | Yes | **High** | Keyed by article id — id changes detach notes |
| `journal_highlights` | `{_version,data}` | Yes | **High** | Anchor into rendered DOM — re-render risk (PRD §6.4 defers) |
| `journal_read_history` | `{_version,data}` | Yes | Low | Append-only |
| `journal_mute_filters` / `journal_user_prefs` | `{_version,data}` | Yes | Low | Small |
| `theme` / `journal_reader_mode` | string | No | None | UI toggles |
| `journal_vue_migration` / `journal_pr_checklist` | widget | No | None | Disposable |

**Cross-cutting:**
1. Two disciplines → any "migrate everything" script must branch on format.
   Recommend folding the two plain-array keys into `createVersionedStorage` in
   Phase 1, **preserving** the existing `_id` backfill.
2. **Article-id stability is the linchpin** — bookmarks, queue, notes, highlights
   all key off `deriveArticleId`. Treat it as frozen; add a regression test locking
   ids for a fixture set (PRD CI gate "localStorage migration tests").
3. New slices carry no migration — version from day one.
4. Quota: versioned slices handle it; the two plain-array keys do not — fold in.
5. Rollback: `exportArticles.js`/`exportNotes.js` + `importArchive.js` already
   exist as the recovery path; add an *old-data* fixture to the migration test.

---

## 8. Baseline scores (empty templates — fill in a browser env)

### Lighthouse — mobile preset (median of 3)

| Route | Perf | A11y | SEO | Best-Pr | LCP (s) | TBT (ms) | CLS | FCP (s) |
|---|---|---|---|---|---|---|---|---|
| `/` | | | | | | | | |
| `/explained/how-chatgpt-works` | | | | | | | | |
| `/topic/ai` | | | | | | | | |
| `/news` | | | | | | | | |
| `/news/tech` | | | | | | | | |
| `/blog` | | | | | | | | |
| `/blog/building-a-news-reader-i-actually-use` | | | | | | | | |

### Lighthouse — desktop preset (median of 3)

| Route | Perf | A11y | SEO | Best-Pr | LCP (s) | TBT (ms) | CLS | FCP (s) |
|---|---|---|---|---|---|---|---|---|
| `/` | | | | | | | | |
| `/explained/how-chatgpt-works` | | | | | | | | |
| `/news` | | | | | | | | |
| `/blog/building-a-news-reader-i-actually-use` | | | | | | | | |

### axe — critical / serious counts

| Route | Critical | Serious | Notes |
|---|---|---|---|
| `/` | | | |
| `/explained/how-chatgpt-works` | | | |
| `/topic/ai` | | | |
| `/news` | | | |
| `/news/tech` | | | |
| `/blog` | | | |
| `/blog/building-a-news-reader-i-actually-use` | | | |

### Contrast ratios (after Phase 1 tokens exist)

| Pair | Ratio | Pass? |
|---|---|---|
| `textMuted` on `paper` (light) | | |
| `textMuted` on `paper` (dark) | | |
| compact meta text (dark) | | |

### Statically known (measured this pass)

| Metric | Value |
|---|---|
| `main.js` gzipped | **414.18 kB** |
| `main.js` raw | 1.56 MB |
| Largest async chunk gzipped | 3.59 kB |
| Server-rendered content | none |
| Render-blocking font stylesheet | Google Fonts CDN (4 families) |
| JSON-LD / robots.txt / sitemap.xml | all absent |

---

## 9. Runtime measurement procedure (run on a machine with Chrome)

```bash
npm run build
npx serve -s build -l 5000 &
npx wait-on http://localhost:5000

ROUTES=( "/" "/explained/how-chatgpt-works" "/topic/ai" "/news" "/news/tech" \
         "/blog" "/blog/building-a-news-reader-i-actually-use" )

# Lighthouse — 3 runs per route, both presets, keep all JSON, compute median
for R in "${ROUTES[@]}"; do
  SAFE=$(echo "$R" | tr '/' '-' | sed 's/^-//'); [ -z "$SAFE" ] && SAFE=home
  for PRESET in mobile desktop; do
    FLAG=""; [ "$PRESET" = desktop ] && FLAG="--preset=desktop"
    for i in 1 2 3; do
      npx lighthouse "http://localhost:5000$R" $FLAG \
        --quiet --chrome-flags="--headless=new --no-sandbox" \
        --output json \
        --output-path "docs/audit-baseline/lighthouse/${SAFE}-${PRESET}-${i}.json"
    done
  done
done

# axe — critical/serious per route
for R in "${ROUTES[@]}"; do
  SAFE=$(echo "$R" | tr '/' '-' | sed 's/^-//'); [ -z "$SAFE" ] && SAFE=home
  npx @axe-core/cli "http://localhost:5000$R" \
    --save "docs/audit-baseline/axe/axe-$SAFE.json"
done
```

**Median of three, never best run.** Lab and field stay separate (PRD §0.4):
Lighthouse cannot measure real INP — add `web-vitals` → self-hosted `/api/vitals`
and read INP/LCP/CLS p75 from field data after deploy.

> Expectation: mobile Performance will be well below 95 until the 414 kB entry
> bundle is split and fonts are self-hosted/preloaded. Treat first numbers as the
> regression baseline, not the goal.

---

## 10. PRD ⇄ repository deltas

1. **Route taxonomy differs.** `/` *is* Explainers home; no `/explainers`; Library
   is `/news/{saved,queue,history,notes}` not `/library/*`; no `/news/publication/:id`;
   `/search` is `/news/search`; `/studio/*` already exists. The PRD's `vercel.json`
   redirect list targets non-existent routes — the real need is legacy → `/news/*`
   and `/radar/*` → `/studio/*`, **already implemented client-side**.
2. **Storage keys differ** — namespaced `journal_*` (see §3), not the PRD's logical names.
3. **Redirects are client-side, not 301/308** — both hosts SPA-fallback; mapping
   already in `routes.js`, just needs lifting into host config.
4. **Fonts already on Google CDN; Inter already active.** Removing Inter is a
   *regression-risk* decision, not greenfield — decide deliberately in Phase 1.
5. **Some §13.1 a11y "violations" already fixed** (`Header`, `ToastStack`). Real
   open items: skip link, focus ring, `alt`, `BiasLabel`, `<article>`.
6. **Semantic tokens + `breakpoints.js` don't exist** — Phase 1 is greenfield here.
7. **Content drift** — 10 explainers + 6 interactives unregistered (dead code/drafts).
8. **Legacy Redux, not RTK** — `legacy_createStore` + hand-written reducers +
   `store.subscribe` persistence; new RTK slices will sit beside a legacy root reducer.
9. **Tooling absent (expected, later-phase)** — no `web-vitals`, Lighthouse CI,
   `quality.yml`, axe dep, robots/sitemap, JSON-LD, self-hosted fonts, SW design doc.
   `serviceWorker.js` exists but is **unregistered** (matches PRD intent).
10. **Build env mismatch** — container Node v22 / `.nvmrc` 16 / Netlify 20. Align before CI.

---

## 11. Architecture & next-step recommendation

**Risks:** 414 kB entry bundle blocks PRD perf targets; no SSR today (entire SEO
plan hinges on the Phase 11 architecture decision); two CSS-in-JS runtimes;
legacy Redux seam for new slices; Node-version mismatch.

**Recommended next step:** proceed to **Phase 1 (design system foundation)** —
low-risk, greenfield (tokens/breakpoints absent), unblocks everything. **In
parallel, prioritize bundle/font work** (split statically-imported editorial
content; self-host + preload fonts) as the largest measurable gap. **Defer the
SSR architecture decision to a dedicated Phase 11 PoC** — do not start it inside
Phase 1. Before all of that, run §9 on a Chrome machine to fill §8 with the true
numeric baseline.

> Awaiting approval before any architecture PoC or production implementation.

---

## 12. Files produced by this audit

All under `docs/audit-baseline/` (no production code modified):

- `PHASE_0_AUDIT.md` — **this consolidated document**
- `README.md`, `route-manifest.md`, `storage-inventory.md`, `rendering-seo.md`,
  `bundle.md`, `accessibility-static.md`, `performance-lab-procedure.md`,
  `scores.md`, `data-migration-risks.md`, `prd-deltas.md` — per-topic copies
- `asset-manifest.json`, `built-index-shell.html` — build artifacts (evidence)
- `axe/`, `lighthouse/`, `screenshots/` — empty dirs for runtime output

(`public/rss.xml` / `atom.xml` were regenerated by the build's `prebuild` hook —
a `lastBuildDate` timestamp only — and reverted.)
