# Accessibility Baseline (code-level)

Automated runtime axe scores could not be produced here (no Chrome — see
`README.md`). The runtime procedure is at the bottom; `scores.md` holds the
empty results tables. What follows is an evidence-based **code** review against
the PRD §13.1 violation table, marking which items are already handled and which
are real, open gaps.

## PRD §13.1 items — re-verified against the actual source

| PRD claim | Actual state in code | Verdict |
|---|---|---|
| `Header` mobile menu toggle missing `aria-expanded` | `Header.js:335` has `aria-expanded={showMenu}`; icon buttons have `aria-label`; overlay has `role="dialog" aria-modal aria-label` | ✅ **Already done** — PRD claim stale |
| `ToastStack` not announced | `ToastStack.js:93` has `role="alert" aria-live="polite"` | ✅ Announced (consider `role="status"` for non-urgent toasts; minor) |
| `ArticleCard` image alt policy inconsistent | `ArticleCard.js:334` uses `alt={article.title}` — **title copied into alt** | ❌ **Real violation** (PRD §4.3) |
| `BiasLabel` colour-only, no methodology | `BiasLabel` rendered at `ArticleCard.js:341` (and imported in `ArticleDetail.js`) | ❌ **Real** — still on cards (PRD §13.2) |
| Icon-only buttons missing labels | Header buttons have `aria-label`; audit other icon buttons at runtime | ⚠️ Partly done |
| `ArticleDetail` no `<article>` landmark | No `<article>` found in `ArticleDetail.js` | ❌ **Open** |
| Search overlay dialog semantics | Header site-menu overlay has dialog semantics; verify the **search** overlay (`GlobalSearchResults`) at runtime | ⚠️ Verify |

## Global accessibility gaps (confirmed in source)

- **No skip link, no `id="main-content"`.** `App.js` renders `<MainContent>`
  (`styled.main`) with no `id`; there is no skip-to-content anchor. PRD §1.7 unstarted.
- **No `:focus-visible` ring in global styles.** `globalstyles.js` has no
  `:focus-visible` rule (grep empty). Keyboard focus visibility relies on UA
  defaults, which styled resets often weaken. PRD §1.7 unstarted.
- **`prefers-reduced-motion` is partly honored** — respected in
  `globalstyles.js`, `hooks/useScrollReveal.js`, `hooks/usePrefersReducedMotion.js`,
  `blog/BlogHome.js`. Good baseline; audit remaining animations (route transition,
  header blur, prose-link reveal) at runtime.
- **Header background is semi-transparent.** `Header.js:25` sets
  `background: ${theme.body}ee` (≈93% alpha) plus `backdrop-filter: blur(12px)`.
  This is alpha on the *background colour* (text stays opaque), so it is not the
  exact "opacity on element" defect PRD §2.1 warns about — but it is still a
  translucent header and should move to the opaque `headerBg` token in Phase 2.

## Semantic-token contrast (cannot verify ratios without runtime)

`Themes.js` today exposes only base primitives (`text`, `textSecondary`,
`accent`, `border`, …) — **none** of the PRD's semantic tokens (`paper`, `ink`,
`textMuted`, `textFaint`, `headerBg`, `focus`, `success`, …) exist yet. The
PRD's contrast-risk pairs (`textMuted` on `paper`, dark-mode meta text) can only
be measured once those tokens are introduced in Phase 1. Record measured ratios
in `scores.md` then.

## Runtime axe procedure (run on a machine with Chrome)

```bash
npm run build
npx serve -s build -l 5000 &
npx wait-on http://localhost:5000

for ROUTE in "/" "/explained/how-chatgpt-works" "/topic/ai" \
             "/news" "/news/tech" "/blog" \
             "/blog/building-a-news-reader-i-actually-use"; do
  SAFE=$(echo "$ROUTE" | tr '/' '-' | sed 's/^-//')
  npx @axe-core/cli "http://localhost:5000$ROUTE" \
    --save "docs/audit-baseline/axe/axe$SAFE.json"
done
```

Record critical/serious counts per route in `scores.md`. Use the **real** slugs
above (from `route-manifest.md`) — do not test invented slugs.
