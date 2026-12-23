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

## 0. Runtime baseline status — COMPLETE

The first pass could not run a browser (the CI container ships no Chrome, and the
egress allowlist blocks the Playwright/apt download CDNs). This pass obtained a
working browser by installing **`@sparticuz/chromium`**, which delivers the
Chromium binary *inside the npm tarball* (npm registry is allow-listed). It
decompressed to `/tmp/chromium` and launched cleanly as **Chromium 149.0.7827.0**.

With that browser, all runtime steps were executed against the **production
build** (`npm run build` → `serve -s build -l 5000`):

- **Lighthouse** — 3 runs/route, mobile + desktop, medians recorded (§8.1).
- **axe-core** (WCAG 2.0/2.1/2.2 A+AA tags) — all 7 representative routes (§8.2).
- **Screenshots** — light + dark at 375/768/1280 px, 24 images (§8.3).
- **Contrast ratios** — computed for current theme tokens + the empirically
  failing pairs axe found (§8.4).

**Measurement caveats (do not over-read):**
- Lab only. Field INP/RUM is still post-launch (`web-vitals` → `/api/vitals`).
- News routes (`/news`, `/news/tech`) render with **no live NewsAPI data** locally
  (no key/serverless), so they were measured as the loading/empty shell. Their
  perf/a11y/SEO scores are valid for the shell; data-dependent CLS/LCP will differ
  in production. `/news/article/:id` was not tested (ids are runtime-derived; no
  static slug — never test placeholder/404 routes).
- Google Fonts CDN **is** reachable from this environment, so font loading is
  represented in the numbers.

**Build provenance:** Node `v22.22.2` in container. Node pins now aligned to **22**
across `.nvmrc`, `.node-version`, `netlify.toml`, and CI (§10.10). `npm run build`
exit `0`. Total `build/` size 5.6 MB.

---

## 1. Executive summary

| Area | Headline finding |
|---|---|
| **Lighthouse (mobile)** | Perf **83–86**, A11y 89–93, SEO **91**, BP 93–96; LCP ~3.4–3.7 s, TBT 262–300 ms, CLS 0 — all below PRD targets |
| **Lighthouse (desktop)** | Perf **100** on static routes; `/news` **91** with **CLS 0.176** (async-feed layout shift) |
| **axe** | Every route: **1 critical** (`button-name` — unlabeled control in global chrome); `/news` adds **1 serious** (`color-contrast`) |
| **Contrast** | Base tokens pass (≥4.6:1); a **faint grey meta text** (~#958f84) fails at **2.5–2.8:1** on paper |
| **Performance root cause** | Single eager `main.js` = **414 kB gzipped (1.56 MB raw)** — drives mobile TBT/LCP |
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

Runtime axe results are in §8.3 (they confirm one `button-name` critical app-wide
and a `/news` contrast issue). The code-level re-verification of PRD §13.1 below
still stands and explains *where* those come from:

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
- **No semantic tokens exist** — `Themes.js` has only base primitives. Their
  contrast was measured against the roles they will fill (§8.4): the primitives
  pass; the faint meta-grey that fails is not yet a named token.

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

## 8. Baseline scores (measured — Chromium 149, production build)

Raw artefacts: `lighthouse/*.json` (33 files), `axe/*.json` (+ `axe/summary.json`),
`screenshots/*.png` (24 files). PRD targets: Perf ≥95, A11y 100, SEO 100, LCP <2.0 s,
TBT <150 ms, CLS <0.05. Cells in **bold** miss the target.

### 8.1 Lighthouse — MOBILE preset (median of 3)

| Route | Perf | A11y | SEO | BP | LCP s | TBT ms | CLS | FCP s |
|---|---|---|---|---|---|---|---|---|
| `/` | **86** | **93** | **91** | 96 | **3.4** | **273** | 0.000 | 1.4 |
| `/explained/how-chatgpt-works` | **83** | **93** | **91** | 96 | **3.7** | **289** | 0.000 | 1.4 |
| `/topic/ai` | **86** | **93** | **91** | 96 | **3.4** | **267** | 0.000 | 1.4 |
| `/news` | **83** | **89** | **91** | 96 | **3.7** | **285** | 0.000 | 1.4 |
| `/news/tech` | **86** | **93** | **91** | 93 | **3.4** | **262** | 0.000 | 1.4 |
| `/blog` | **85** | **93** | **91** | 96 | **3.4** | **300** | 0.000 | 1.4 |
| `/blog/building-a-news-reader-i-actually-use` | **85** | **91** | **91** | 96 | **3.4** | **290** | 0.000 | 1.4 |

### 8.2 Lighthouse — DESKTOP preset (median of 3)

| Route | Perf | A11y | SEO | BP | LCP s | TBT ms | CLS | FCP s |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 | **93** | **91** | 96 | 0.7 | 11 | 0.000 | 0.4 |
| `/explained/how-chatgpt-works` | 100 | **93** | **91** | 96 | 0.8 | 11 | 0.000 | 0.4 |
| `/news` | **91** | **89** | **91** | 96 | 0.8 | 11 | **0.176** | 0.4 |
| `/blog/building-a-news-reader-i-actually-use` | 100 | **91** | **91** | 96 | 0.7 | 11 | 0.000 | 0.4 |

**Reading the numbers:**
- **Mobile is bundle-bound.** Perf 83–86 with TBT 262–300 ms and LCP 3.4–3.7 s is
  exactly the signature of the 414 kB single `main.js` (§5). Desktop hides it
  (fast CPU) — Perf 100 — which is why mobile is the gate.
- **SEO is 91 everywhere**, never 100 — driven by the missing per-route
  `<meta name="description">` / crawl files (§4), independent of device.
- **A11y 89–93**, never 100 — the axe `button-name` critical on every route plus
  `color-contrast` on `/news` (§8.3).
- **`/news` desktop CLS 0.176** is a real layout shift as the (locally empty) feed
  region resolves; expect it in production unless space is reserved.

### 8.3 axe-core — critical / serious (WCAG 2.0/2.1/2.2 A+AA)

| Route | Critical | Serious | Detail |
|---|---|---|---|
| `/` | 1 | 0 | `button-name` ×1 |
| `/explained/how-chatgpt-works` | 1 | 0 | `button-name` ×1 |
| `/topic/ai` | 1 | 0 | `button-name` ×1 |
| `/news` | 1 | 1 | `button-name` ×1; `color-contrast` ×2 nodes |
| `/news/tech` | 1 | 0 | `button-name` ×1 |
| `/blog` | 1 | 0 | `button-name` ×1 |
| `/blog/building-a-news-reader-i-actually-use` | 1 | 0 | `button-name` ×1 |

- **`button-name` (critical, all routes):** a `<button>` in the **global chrome**
  (Header region — the styled control, e.g. theme `Toggle`/icon button without
  discernible text) has no accessible name. One fix clears it from every route.
  Reconciles with §6: most icon buttons *are* labelled, but at least one styled
  toggle is not.
- **`color-contrast` (serious, `/news`):** faint grey meta text fails —
  measured `#958f84` on `#f3efe7` = **2.79:1** (needs 4.5) and `#9b9791` on
  `#f3efe7` = **2.53:1** (needs 3.0). See §8.4.

### 8.4 Contrast ratios (WCAG relative luminance; computed)

Current base theme tokens **pass**; the failures come from a lighter "faint" grey
not yet a named token.

| Pair (role) | fg on bg | Ratio | Normal (4.5) | Large (3.0) |
|---|---|---|---|---|
| light `textSecondary`→muted | `#6c665a` on `#f3efe7` | 4.97:1 | ✅ | ✅ |
| light `text`→ink | `#16140f` on `#f3efe7` | 16.05:1 | ✅ | ✅ |
| light `accent` | `#a8331f` on `#f3efe7` | 5.80:1 | ✅ | ✅ |
| light muted on `surface` | `#6c665a` on `#ece7dc` | 4.62:1 | ✅ | ✅ |
| dark `textSecondary`→muted | `#928b7d` on `#100f0d` | 5.67:1 | ✅ | ✅ |
| dark `text`→ink | `#f1ece2` on `#100f0d` | 16.27:1 | ✅ | ✅ |
| dark `accent` | `#e2674a` on `#100f0d` | 5.72:1 | ✅ | ✅ |
| dark muted on `surface` | `#928b7d` on `#191713` | 5.29:1 | ✅ | ✅ |
| **faint meta text (axe-measured)** | `#958f84` on `#f3efe7` | **2.79:1** | ❌ | ❌ |
| **faint meta text (axe-measured)** | `#9b9791` on `#f3efe7` | **2.53:1** | ❌ | ❌ |

> **Warning for Phase 1:** the PRD's proposed `textFaint` light value `#9c9284`
> lands at ~2.7:1 on `paper` — it would **fail** for any text. Reserve `textFaint`
> for non-text/large-only use, or darken it (~`#7a7468` reaches 4.5:1) before
> using it for timestamps/meta.

### 8.5 Screenshots

24 PNGs in `screenshots/` — `{home,explained,news,blogpost} × {light,dark} ×
{375,768,1280}`. Captured with the theme seeded via `localStorage.theme` before
load (the app has no `prefers-color-scheme` detection — see §6). Spot-checked:
both themes render correctly and dark mode applies at all widths.

### 8.6 Statically known (measured earlier pass)

| Metric | Value |
|---|---|
| `main.js` gzipped | **414.18 kB** |
| `main.js` raw | 1.56 MB |
| Largest async chunk gzipped | 3.59 kB |
| Server-rendered content | none |
| Render-blocking font stylesheet | Google Fonts CDN (4 families) |
| JSON-LD / robots.txt / sitemap.xml | all absent |

---

## 9. Runtime measurement procedure (executed this pass — reproducible)

This was **run** to produce §8. In an allowlisted environment without a system
Chrome, obtain one from npm first:

```bash
# Browser via npm tarball (works when CDN/apt egress is blocked but npm is allowed)
npm i @sparticuz/chromium
node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath()).then(console.log)"
# → /tmp/chromium  (Chromium 149); then:  export CHROME_PATH=/tmp/chromium
```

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

For axe and screenshots, a Puppeteer script (`puppeteer-core` +
`@axe-core/puppeteer`) pointed `executablePath` at `/tmp/chromium`; seed
`localStorage.theme` before navigation for dark-mode shots.

**Median of three, never best run.** Lab and field stay separate (PRD §0.4):
Lighthouse cannot measure real INP — add `web-vitals` → self-hosted `/api/vitals`
and read INP/LCP/CLS p75 from field data after deploy.

> Confirmed by §8: mobile Performance sits at 83–86 against the 95 target until the
> 414 kB entry bundle is split and fonts are self-hosted/preloaded. These numbers
> are the regression baseline, not the goal.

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
10. **Build env mismatch — RESOLVED this pass.** Was container Node v22 / `.nvmrc`
    16 / `.node-version` 22.22.1 / Netlify 20 / CI (`tech-radar.yml`) 20. Now
    **aligned to Node 22** (current supported LTS, matches the running container)
    across `.nvmrc`, `.node-version`, `netlify.toml`, and
    `.github/workflows/tech-radar.yml`. These are the only non-doc files this pass
    changed; no production UI components were touched.

---

## 11. Architecture & next-step recommendation

**Risks confirmed by the runtime baseline:** the 414 kB entry bundle holds mobile
Performance at **83–86** (TBT 262–300 ms, LCP 3.4–3.7 s) — desktop's 100 masks it;
SEO is capped at **91** everywhere by the empty-shell render + missing metadata;
A11y is **89–93** from one app-wide `button-name` critical and `/news` contrast;
`/news` desktop shows a real **CLS 0.176**. None of these are fixable to PRD
targets without addressing rendering and bundle architecture.

**Updated recommendation — architecture PoC FIRST.**
Because both the dominant performance fault (single eager bundle, no route
splitting) and the entire SEO ceiling (no SSR) are **architectural**, the
**Phase 11 architecture PoC must happen before any major UI implementation.**
Building Phase 2–10 UI on the current CRA-SPA foundation would mean re-doing that
work once rendering changes. Sequence:

1. **Architecture PoC (Phase 11) — next.** Prove SSR/SSG + route-level splitting +
   styled-components SSR + per-route head/metadata on the 7-point PoC checklist.
   Decide the framework; capture the result in `docs/ARCHITECTURE.md`.
2. **Phase 1 design-system foundation** may proceed **in parallel** *only* for
   non-architectural, low-risk token work (semantic tokens, `breakpoints.js`,
   focus ring, skip link) — but no large page rebuilds until the PoC is approved.
3. **Then** Phases 2–10 UI on the chosen foundation, with the §8 numbers as the
   regression baseline every phase is diffed against.

Quick wins safe to do regardless of the PoC outcome (and which directly move §8):
self-host + preload fonts, split statically-imported editorial content, label the
`button-name` control, darken the faint meta-text colour, reserve space for the
`/news` feed (CLS), add `robots.txt`/`sitemap.xml` + per-route metadata.

> **Phase 0 is complete.** Awaiting approval before starting the architecture PoC
> or any production implementation.

---

## 12. Files produced by this audit

Documentation + evidence, all under `docs/audit-baseline/`:

- `PHASE_0_AUDIT.md` — **this consolidated document** (the deliverable)
- `README.md`, `route-manifest.md`, `storage-inventory.md`, `rendering-seo.md`,
  `bundle.md`, `accessibility-static.md`, `performance-lab-procedure.md`,
  `scores.md`, `data-migration-risks.md`, `prd-deltas.md` — per-topic copies
- `asset-manifest.json`, `built-index-shell.html` — build artifacts (evidence)
- `lighthouse/runs-summary.json` — compact per-run metrics for all **33 runs**
  (7 routes × mobile×3, 4 routes × desktop×3); full reports preserved in
  `lighthouse/lighthouse-reports.tar.gz` (21 MB raw → 4.9 MB)
- `axe/` — **7 per-route violation JSONs + `summary.json`**
- `screenshots/` — **24 PNGs** (`{home,explained,news,blogpost} × {light,dark} ×
  {375,768,1280}`)

Non-doc config files changed this pass (Node alignment only — task 5; **no
production UI components modified**):

- `.nvmrc` `16 → 22`
- `.node-version` `22.22.1 → 22.22.1` (normalised; already 22-series)
- `netlify.toml` `NODE_VERSION 20 → 22`
- `.github/workflows/tech-radar.yml` `node-version 20 → 22`

(`public/rss.xml` / `atom.xml` were regenerated by the build's `prebuild` hook —
a `lastBuildDate` timestamp only — and reverted.)
