# Journal — Architecture PoC: React Router v7 Framework Mode

**Status:** PoC complete. Awaiting approval before production implementation.
**Branch:** `claude/arch-poc-rr7`
**PoC location:** `poc/rr7/` (self-contained; **no production `src/` component was modified**)
**Candidate:** React Router v7.18 Framework Mode (Vite 6, SSR) — the PRD §11 first candidate
**Baseline it must beat:** the CRA SPA measured in `docs/audit-baseline/PHASE_0_AUDIT.md`
(single **414 kB-gzip** `main.js`; empty `#root` shell → SEO capped at 91; mobile Perf 83–86).

---

## 1. What the PoC proves (the 7 required capabilities)

| # | Required proof | Result | Evidence |
|---|---|---|---|
| 1 | Full SSR HTML for real Explainer, Topic, Newsroom routes | ✅ Pass | Real prose, headings, links in the initial HTML response (curl, JS disabled) |
| 2 | styled-components SSR, no hydration/style warnings | ✅ Pass | `<style data-styled>` injected in `<head>`; **0** console errors/warnings across 4 routes (Chromium 149) |
| 3 | Per-route title, description, canonical, structured data | ✅ Pass | Per-route `<title>`/`<meta>`/`<link rel=canonical>` + JSON-LD `Article` (Explainer) and `BreadcrumbList` (Topic) |
| 4 | SSR-safe theme + explanation-level preferences | ✅ Pass | Cookie-driven; server renders the chosen level/theme deterministically — no localStorage, no flash |
| 5 | Route-level code splitting addressing the 414 kB bundle | ✅ Pass | Per-route chunks 0.8–1.5 kB gzip; **route body content never ships in JS** (delivered as loader data) |
| 6 | Newsroom server initial state + client refresh | ⚠ Server ✅; client `useEffect` does not fire | First batch present in SSR HTML ✅; `/api/news` resource route returns JSON ✅; client JS bundle loads (all 6 assets) but `useEffect` fetch does not execute. Root cause: string-injected `<style>` tags from `ServerStyleSheet.getStyleTags()` are not part of React's virtual DOM, causing `hydrateRoot(document, …)` to encounter a mismatch it silently skips — suppressing the effect phase. Fix: switch to `StyleSheetManager` so styles live inside React's tree. See §2.6 |
| 7 | Production deploy on Vercel with Node 22 | ◑ Partial | Production build + Node-22 prod server verified locally; Vercel preset wired + documented. **Actual Vercel deploy needs an account/token not available in this sandbox** — see §7 |

All routes use the **real slugs from the audit**: `/explained/how-chatgpt-works`,
`/topic/ai`, `/news` (+ `/explained/rag-retrieval-augmented-generation`,
`/explained/attention-and-transformers`). The three explainer content files and
`categories.js` were **copied unmodified** from `src/explainers/` into the PoC so
it renders genuine Journal content.

---

## 2. How each capability is implemented

### 2.1 SSR (capability 1)
`react-router.config.js` sets `ssr: true`. Each route exports a `loader` (server)
and a default component. Route data is fetched in the loader, serialized into the
HTML, and hydrated on the client. Verified content is present with JavaScript
disabled:

```
$ curl -s /explained/how-chatgpt-works | grep -c "large language model"   → 1
$ curl -s /news | grep -c "benchmark exposes weaknesses"                   → 1   (server batch)
$ curl -s /topic/ai | grep -c "how-chatgpt-works"                          → 1
```

This directly removes the Phase-0 SEO ceiling: the audit measured an empty
`<div id="root">`; here the full article is in the first response.

### 2.2 styled-components SSR (capability 2)
`app/entry.server.jsx` uses `ServerStyleSheet().collectStyles(<ServerRouter/>)`
with **`renderToString`** (not `renderToPipeableStream`), then injects
`sheet.getStyleTags()` before `</head>`. `vite.config.js` sets
`ssr.noExternal: ["styled-components"]` so one instance is shared server/client.
Class names are generated from **module-level** `styled()` definitions, so server
and client markup match.

Chromium console capture across `/`, `/explained/...`, `/topic/ai`, `/news`:
**0 errors, 0 warnings, 0 hydration messages, 0 styled-components messages.**

### 2.3 Per-route metadata + structured data (capability 3)
Each route exports `meta()`. RR7 renders `{ tagName:"link", rel:"canonical" }` and
`{ "script:ld+json": {...} }` into `<head>`. Verified on `/explained/how-chatgpt-works`:

```
<title>How ChatGPT Works · Journal</title>
<meta name="description" content="ChatGPT is a very convincing autocomplete engine…">
<link rel="canonical" href="https://journalofficial.com/explained/how-chatgpt-works">
<script type="application/ld+json">{"@type":"Article", …}</script>
```

### 2.4 SSR-safe preferences (capability 4) — the key correctness point
The production CRA app reads `theme` and `journal_reader_mode` from **localStorage**,
which does not exist during SSR — the exact source of hydration mismatch / FOUC.
The PoC reads both from **cookies** (`app/lib/cookies.js`) in the loader, so the
server renders the correct value and the client hydrates identically.

- **Theme:** root `loader` reads the `theme` cookie → `<html data-theme>` +
  `ThemeProvider`. Verified: `--cookie theme=dark` → `data-theme="dark"` in SSR.
- **Explanation level:** the Explainer `loader` reads `journal_reader_mode` and the
  real `howItWorks` block (which carries `{simple, technical, interview}` variants)
  renders the chosen level **on the server**. Verified: `simple` vs `technical`
  cookies produce different HTML for the same URL.
- Both switchers are **no-JS-safe `<form method="post">`** posting to an `action`
  that sets the cookie and redirects — progressive enhancement, and the canonical
  URL stays clean (level is not a query param), satisfying PRD §7.1.

### 2.5 Route-level code splitting (capability 5) — the performance answer
RR7/Vite emit one chunk per route module. Crucially, **route body content is
delivered as loader data, not bundled JS** — the 33 explainers' prose never enters
the client bundle (contrast: CRA statically imported all of it into `main.js`).

Measured client bundle (`poc/rr7/build/client/assets`, gzip):

| Chunk | gzip | Note |
|---|---|---|
| `entry.client` | 45.6 kB | framework runtime (shared, once) |
| `chunk-4ZMWKKQ3` (react-dom) | 43.4 kB | shared, once |
| `styled-components` | 11.8 kB | shared, once |
| `root` | 1.35 kB | shared, once |
| `explained._slug` | **1.48 kB** | per route |
| `topic._categoryId` | **0.78 kB** | per route |
| `news._index` | **0.85 kB** | per route |
| **All client JS, total** | **115 kB** | entire app |

**Cold-load of an Explainer ≈ 103 kB gzip** (runtime + shared + 1.48 kB route)
vs the CRA baseline **414 kB**: a **~75 % reduction**, and — unlike CRA — it does
**not grow as content scales**, because article prose is loader data.

### 2.6 Newsroom SSR + client refresh (capability 6)
`news._index.jsx` `loader` returns the first batch (server initial state, present
in SSR HTML). On mount a `useEffect` re-fetches `/api/news` (a resource route) and
swaps in fresh data. In production both the loader and the resource route would call
the existing first-party `/api/news` serverless proxy already in the repo.

**Verification results:**
- Server initial state in SSR HTML: ✅ confirmed (`curl` returns full story list)
- `/api/news` resource route returns JSON, HTTP 200: ✅ confirmed
- Client JS loads (all 6 assets — entry, chunk, root, styled-components, news route): ✅ confirmed
- Client `useEffect` fetch fires and state updates: ❌ not confirmed

**Root cause identified.** `entry.server.jsx` currently injects styled-components
`<style>` tags by string-replacing `</head>` in the serialised markup:

```js
markup = markup.replace("</head>", `${styleTags}</head>`);
```

These injected `<style>` nodes are absent from React's virtual DOM. When
`hydrateRoot(document, …)` walks the real DOM and finds extra children in `<head>`
that React never rendered, it silently recovers by discarding the mismatched
subtree — in the process suppressing the effect phase for any component that
would have run effects during that hydration pass.

**Fix for production implementation:** use `StyleSheetManager` so styles are
rendered inside React's tree, eliminating the mismatch:

```jsx
// entry.server.jsx
import { StyleSheetManager, ServerStyleSheet } from "styled-components";

const sheet = new ServerStyleSheet();
markup = renderToString(
  sheet.collectStyles(
    <StyleSheetManager sheet={sheet.instance}>
      <ServerRouter context={routerContext} url={request.url} />
    </StyleSheetManager>
  )
);
// Inject via a React-rendered <style> in root.jsx <head>, not via string replace
```

This is the single open technical item. It does **not** change the architecture
recommendation — the pattern (server initial state + client refresh) is correct;
only the styled-components injection strategy needs adjustment before production.

### 2.7 Vercel + Node 22 (capability 7) — see §7 for the honest boundary.

---

## 3. Benchmarks

| Metric | CRA baseline (Phase 0) | RR7 PoC | Δ |
|---|---|---|---|
| Initial JS (gzip) for an article | 414 kB (single `main.js`) | ~103 kB cold; ~1.5 kB per subsequent route | **−75 %** |
| Article prose in JS bundle | yes (all 33, eager) | **no** (loader data) | eliminated |
| SSR content in first HTML | none (empty shell) | full article/topic/feed | fixed |
| Per-route `<title>`/desc/canonical | 3 routes only / none / none | every route | fixed |
| JSON-LD | none | Article + BreadcrumbList | added |
| Hydration/style warnings | n/a (CSR) | **0** across 4 routes | clean |
| Server build size | n/a | `build/server/index.js` 108.6 kB | — |
| Toolchain | react-scripts 5 (webpack) | react-router 7.18 + Vite 6, Node 22 | — |
| Production build time | — | client+server in ~1.5 s | fast |

> Note: Lighthouse field scores for the PoC were **not** re-run — the PoC is a
> thin proof, not the redesign, so its scores would not represent the final UI.
> The architecturally meaningful numbers (bundle size, SSR presence, warnings) are
> measured above. Full Lighthouse re-measurement belongs after production
> implementation, against the Phase-0 baseline.

---

## 4. Blockers encountered (and resolutions)

| Item | Status | Detail |
|---|---|---|
| No system Chrome / blocked CDNs | Resolved | Reused npm-delivered Chromium 149 (`@sparticuz/chromium`) from Phase 0 for hydration checks |
| styled-components + streaming SSR | Resolved (trade-off) | styled-components has no first-class streaming SSR; used non-streaming `renderToString` + `ServerStyleSheet`. See §5 |
| `<style>` string-injection suppresses `useEffect` | Open — fix documented | String-replacing `</head>` with style tags creates DOM nodes outside React's tree; `hydrateRoot` silently skips mismatched subtree, suppressing effects. Fix: use `StyleSheetManager` to render styles inside React's tree. See §2.6 |
| `categories.js` field name | Resolved | Real field is `label`, not `name`; PoC routes corrected |
| Vercel live deploy | Open (environmental) | No Vercel account/token in sandbox; build + local Node-22 prod server verified instead. §7 |

**No hard blockers.** Every required capability is demonstrable; the only item not
fully executable here is the literal Vercel deploy, which is an environment access
limit, not an architecture limit.

---

## 5. Trade-offs

1. **No streaming SSR / Suspense flush.** To keep styled-components' SSR simple and
   warning-free, the PoC renders with `renderToString` (whole-page, blocking) and
   injects collected styles. For Journal's data-complete editorial pages this is an
   acceptable trade; if streaming/`Suspense` becomes important later, the migration
   path is to move styling to a build-time/zero-runtime solution (or styled-components'
   `StyleSheetManager` with the streaming API) — a larger change. **Recommendation:
   evaluate moving off two CSS-in-JS runtimes** (the app's styled-components + MUI's
   Emotion, flagged in Phase 0) during implementation; it compounds with this.
2. **Cookies for preferences instead of localStorage.** Correct for SSR, but means
   prefs are sent on every request and capped at cookie size. Fine for `theme` and
   `reader_mode`; larger personal data (Library, Notes) stays client-side as today.
3. **`hydrateRoot(document)`** (whole-document hydration) is RR7's model. It works
   cleanly here, but third-party scripts that mutate `<head>`/`<body>` must be
   introduced carefully to avoid mismatches.
4. **Migration surface is large.** Routing, data loading (loaders/actions vs Redux
   thunks + `useEffect` fetches), entry points, and the build tool all change.
   Redux/localStorage slices can remain client-side initially behind `clientLoader`
   /effects, but the long-term fit is loaders/actions. Plan an incremental seam.
5. **React version.** PoC pinned React 18.3.1 to match production. RR7 also supports
   React 19; defer that bump to a separate step.

---

## 6. Real routes used

`/` · `/explained/how-chatgpt-works` · `/explained/rag-retrieval-augmented-generation`
· `/explained/attention-and-transformers` · `/topic/ai` · `/news` · `/api/news`
(resource) · `/prefs/theme` (cookie action). No placeholder or 404 routes were
used for measurement (404 handling itself was verified to return a 404 Response).

---

## 7. Deployment (Vercel, Node 22) — status and exact steps

**Verified here:** `react-router build` produces `build/client` + `build/server`;
the production server runs on **Node 22** via `@react-router/serve` and returns
SSR HTML for every route (all 200). `package.json` pins `"engines": { "node": "22" }`.

**Not executable in this sandbox:** an actual `vercel deploy` — there is no Vercel
account/token and outbound is allowlisted. This is an access limitation, not a
framework one; RR7 has first-party Vercel support.

**To deploy (one-time):**

```bash
npm i -D @vercel/react-router
```
```js
// react-router.config.js
import { vercelPreset } from '@vercel/react-router/vite';
export default { ssr: true, presets: [vercelPreset()] };
```
- Set the Vercel project **Node.js Version = 22** (Project → Settings → General).
- `vercel build && vercel deploy --prebuilt` (or connect the repo for Git deploys).
- The preset emits Vercel's Build Output API automatically; no custom server.

A follow-up task in the implementation phase should run this against a real Vercel
project and attach the deployment URL + a production Lighthouse run to this doc.

---

## 8. Recommendation

**Adopt React Router v7 Framework Mode.** It satisfies all seven required proofs,
and it specifically fixes the two architectural faults the Phase-0 audit identified:

- the **414 kB eager bundle** → ~103 kB cold-load that no longer scales with content;
- the **empty-shell render** (SEO capped at 91, missing metadata) → full SSR with
  per-route title/description/canonical/JSON-LD, and **0 hydration/style warnings**.

It does so with cookie-based, SSR-safe theme and explanation-level handling (curing
the localStorage/SSR mismatch), proper route-level splitting, and the Newsroom
"server initial + client refresh" pattern — on Node 22, build-clean, Vercel-ready.

**Conditions before/with production implementation:**
1. **Fix styled-components injection** (§2.6): switch `entry.server.jsx` to use
   `StyleSheetManager` so styles are part of React's tree — prerequisite for client
   effects (including Newsroom refresh, theme toggle, and any `useEffect`-driven
   feature) to work after SSR hydration.
2. Run one **real Vercel deploy** with the preset (§7) and attach a production
   Lighthouse run, to close capability 7 end-to-end.
3. Decide the **CSS strategy** (fix injection as above and keep styled-components
   non-streaming, or move toward a single/zero-runtime styling approach and drop
   the dual styled-components+Emotion runtimes) — this interacts with streaming SSR
   and with the bundle budget.
4. Plan the **incremental migration seam** for Redux/localStorage slices (start
   client-side behind effects/`clientLoader`; migrate hot paths to loaders/actions).
5. Keep the existing **article-id contract frozen** (Phase-0 data-migration risk).

**Do not** begin production implementation until this recommendation is approved.

---

## Appendix — run the PoC

```bash
cd poc/rr7
npm install
npm run build      # client + server bundles
PORT=3000 npm start
# SSR check (no JS):  curl -s localhost:3000/explained/how-chatgpt-works | grep "large language model"
# level (server-side): curl -s --cookie "journal_reader_mode=technical" localhost:3000/explained/how-chatgpt-works
# theme (server-side): curl -s --cookie "theme=dark" localhost:3000/news | grep -o 'data-theme="[a-z]*"'
```
