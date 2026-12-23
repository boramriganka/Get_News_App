# Rendering Model & SEO Baseline

## Rendering model: client-only SPA (confirmed)

- `src/index.js` uses `createRoot(...).render(<App/>)` inside `React.StrictMode`.
  No `hydrateRoot`, no server entry. CRA `react-scripts build`.
- Built `build/index.html` body is exactly:
  ```html
  <div id="root"></div>
  ```
  (saved as `built-index-shell.html`). **No initial content is server-rendered.**
- Host config confirms SPA fallback, not SSR:
  - `vercel.json`: rewrites `/(.*)` → `/index.html`
  - `netlify.toml`: `/*` → `/index.html` status `200`
- Consequence: every route returns the same empty shell to a crawler or a
  no-JS client. This is the central SEO gap the PRD Phase 11 addresses.

## `<head>` / metadata

- **Single static `<title>`** in `public/index.html`:
  `"Journal · Tech Radar & News"` — used for all routes until JS swaps it.
- **Single static `<meta name="description">`** for all routes.
- Per-route `<title>` is set client-side by `hooks/useDocumentTitle.js`, but only
  **3 components** call it. Most routes never update title/description.
- No client-side `<meta name="description">` management on any route.
- No `<link rel="canonical">` anywhere — relevant to PRD §7.1 explainer-level
  canonical requirement and to duplicate-content risk generally.

## Structured data

- **No JSON-LD / schema.org anywhere** in `src/` or `public/`. PRD §11.5
  (`Article`, `BreadcrumbList`, `WebSite`+`SearchAction`) is entirely unstarted.

## Crawl files

- **No `public/robots.txt`.**
- **No `public/sitemap.xml`.**
- RSS/Atom **do** exist and are generated at build time:
  `scripts/generate-rss.mjs` (runs in `prebuild`) wrote `public/rss.xml` and
  `public/atom.xml` (build log: "Generated rss.xml and atom.xml (20 posts)").
  `public/index.html` links both via `<link rel="alternate">`. PRD §0.8 (RSS
  verification) is therefore largely satisfied; validate XML well-formedness in
  the browser-environment pass.

## Fonts (render path)

- Fonts are loaded from **Google Fonts CDN**, not self-hosted:
  `public/index.html` has `preconnect` to `fonts.googleapis.com` /
  `fonts.gstatic.com` and one blocking stylesheet `<link>` pulling
  **Fraunces + Newsreader + Inter + JetBrains Mono** with `display=swap`.
- **`Inter` is currently loaded and in use** as `--font-sans`
  (`src/components/globalstyles.js`). PRD §1.8 asks to re-evaluate whether Inter
  is needed before self-hosting — note it is already a hard dependency today.
- **No `<link rel="preload">` for fonts** (0 preload tags in built HTML).
- Render-path risk: a render-blocking third-party stylesheet request on the
  critical path is an LCP/FCP liability and a third-party dependency. PRD §1.8
  (self-host, max 2 preloads, `font-display` inside `@font-face`) is unstarted.

## API / backend (already present)

- `api/news.js`, `api/article.js`, `api/summarize.js`, `api/_helpers.js` are
  serverless functions (Vercel-style `module.exports = (req,res)=>…`). News is
  proxied server-side through `/api` with the NewsAPI key kept server-side.
  This means a first-party proxy pattern (relevant to PRD §4.4 publication icons
  and §12 image pipeline) is already an available mechanism.

## SEO summary

| Item | State |
|---|---|
| Server-rendered content | ❌ none (empty shell) |
| Per-route `<title>` | ⚠️ only 3 components |
| Per-route description | ❌ |
| Canonical tags | ❌ |
| JSON-LD structured data | ❌ |
| robots.txt | ❌ |
| sitemap.xml | ❌ |
| RSS / Atom | ✅ generated at build |
| Self-hosted fonts | ❌ (Google CDN, blocking) |
