# Baseline Scores (to populate in a browser environment)

These tables are **empty templates**. They could not be filled in the audit
container (no Chrome — see `README.md`). Run the procedures in
`performance-lab-procedure.md` and `accessibility-static.md`, then fill in and
commit. Median of three runs for Lighthouse.

## Lighthouse — mobile preset (median of 3)

| Route | Perf | A11y | SEO | Best-Pr | LCP (s) | TBT (ms) | CLS | FCP (s) |
|---|---|---|---|---|---|---|---|---|
| `/` | | | | | | | | |
| `/explained/how-chatgpt-works` | | | | | | | | |
| `/topic/ai` | | | | | | | | |
| `/news` | | | | | | | | |
| `/news/tech` | | | | | | | | |
| `/blog` | | | | | | | | |
| `/blog/building-a-news-reader-i-actually-use` | | | | | | | | |

## Lighthouse — desktop preset (median of 3)

| Route | Perf | A11y | SEO | Best-Pr | LCP (s) | TBT (ms) | CLS | FCP (s) |
|---|---|---|---|---|---|---|---|---|
| `/` | | | | | | | | |
| `/explained/how-chatgpt-works` | | | | | | | | |
| `/news` | | | | | | | | |
| `/blog/building-a-news-reader-i-actually-use` | | | | | | | | |

## axe — critical / serious violation counts

| Route | Critical | Serious | Notes |
|---|---|---|---|
| `/` | | | |
| `/explained/how-chatgpt-works` | | | |
| `/topic/ai` | | | |
| `/news` | | | |
| `/news/tech` | | | |
| `/blog` | | | |
| `/blog/building-a-news-reader-i-actually-use` | | | |

## Contrast ratios (after Phase 1 semantic tokens exist)

| Pair | Ratio | Pass (4.5:1 text / 3:1 large)? |
|---|---|---|
| `textMuted` on `paper` (light) | | |
| `textMuted` on `paper` (dark) | | |
| compact meta text (dark) | | |

## Statically known (already measured this pass)

| Metric | Value |
|---|---|
| `main.js` gzipped | **414.18 kB** |
| `main.js` raw | 1.56 MB |
| Largest async chunk gzipped | 3.59 kB |
| Server-rendered content | none (empty `#root` shell) |
| Render-blocking font stylesheet | Google Fonts CDN (4 families) |
| JSON-LD structured data | absent |
| robots.txt / sitemap.xml | absent |
