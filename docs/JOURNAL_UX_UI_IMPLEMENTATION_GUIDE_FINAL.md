# Journal — UX/UI Implementation Guide (Final)
# Addendum to Journal 2.0 Master PRD

**Status:** Approved for Phase 0 only. No production component changes until all approval gates are passed.
**Authoritative vision:** Journal 2.0 Master PRD (Mriganka Bora)
**Inspiration:** Rest of World, Increment Magazine, The Atlantic, The Pudding

---

## Final Corrections Applied

| # | Correction | Section |
|---|---|---|
| 1 | Context Bridge scoring — 5 separate signals, no publication recency, calibration, precision over recall | §5.2 |
| 2 | Context feedback stored separately; shared link confidence never mutated | §5.3 |
| 3 | Publication icons — no localStorage data-URI; curated local or first-party proxy; initials fallback | §4.4 |
| 4 | Font system — compare Inter vs system UI before requiring it; licence check; subsets documented | §1.8 |
| 5 | Explanation-level URL behaviour — canonical, no indexing of variants, replaceState, anchor preservation | §7.1 |
| 6 | Code splitting — no blanket React.lazy on route components; SSR framework handles routes; explicit lazy-load list | §12.3 |
| 7 | Redirects — HTTP 301/308 only; no chains; legacy URL tests; internal link updates | §11.4 |
| 8 | Rendering terminology — architecture-neutral freshness requirements; framework mapping after PoC | §11.2 |
| 9 | Search shortcut — ignores editable elements, modifier keys, prevented events, IME composition | §2.7 |
| 10 | Email ops spec (double opt-in through template testing); /rss.xml verification step | §10.8 |
| 11 | Blog author — compact byline at top; one expanded block at end; no duplication | §8.2 |
| 12 | Interactive demos — visible static explanation for all users, not only screen reader / no-JS fallback | §7.2 |
| 13 | Sensitive stories — same action locations; restrain decoration only | §6.2 |
| 14 | Explainer endings — capability set with conditions; never render empty sections | §7.3 |
| 15 | Context Bridge editorial tooling — Studio requirements | §5.5 |
| 16 | Content freshness — published/updated/reviewed dates; optional freshness status | §5.6 |
| 17 | External link health — scheduled process for broken URLs, redirects, domain changes | §5.7 |
| 18 | Context Bridge analytics — 6 tracked signals; editorial vs automatic distinguished | §5.4 |
| 19 | Service worker — complete section; registration remains disabled; future caching doc requirements | §12.4 |
| 20 | Complete delivery plan — full implementation order, dependency graph, all CI gates, rollback, post-release monitoring | §14 |

---

## Phase 0 — Pre-implementation Audit

Complete every item before modifying any component. Commit results to `docs/audit-baseline/`.

### 0.1 Build and route manifest

```bash
npm run build
# Capture all routes and chunk sizes
node -e "
  const fs = require('fs');
  const path = require('path');
  const statsFile = path.join('build', 'asset-manifest.json');
  const stats = JSON.parse(fs.readFileSync(statsFile, 'utf8'));
  console.log(JSON.stringify(stats, null, 2));
" > docs/audit-baseline/asset-manifest.json
```

List every defined route (from `src/routes.js`) and its entry chunk. Store as `docs/audit-baseline/route-manifest.md`.

### 0.2 Lighthouse — representative routes, median of three runs

Routes to test: `/`, `/explained/[any-slug]`, `/news`, `/news/article/[any-id]`, `/blog`, `/blog/[any-slug]`, `/topic/[any-id]`

```bash
# Run three times per route on both mobile (default) and desktop presets
# Record median for each metric across runs
# Store all JSON reports in docs/audit-baseline/lighthouse/
npx lighthouse http://localhost:5000/ \
  --output json \
  --output-path docs/audit-baseline/lighthouse/home-mobile-1.json

# After all runs, compute medians and write to:
# docs/audit-baseline/scores.md
```

**Median, not best run.** A single run can be misleading due to CPU scheduling variance.

### 0.3 Accessibility baseline

```bash
for ROUTE in "/" "/explained/test" "/news" "/blog/test" "/topic/test"; do
  SAFE=$(echo "$ROUTE" | tr '/' '-' | tr -d '^-')
  npx axe-cli "http://localhost:5000$ROUTE" \
    --exit \
    --save "docs/audit-baseline/axe/axe$SAFE.json" || true
done
```

Record critical and serious violation counts per route in `docs/audit-baseline/scores.md`.

### 0.4 Lab performance vs. field Core Web Vitals

**These are separate measurement systems and must be reported separately.**

**Lab (Lighthouse):** Simulated throttled device. Measures LCP, TBT, CLS, FCP, TTFB. Controlled and reproducible. Use for regression detection per deploy. Cannot measure real INP.

**Field (RUM):** Installs `web-vitals` library. Reports from real users on real devices. Required for INP, which Lighthouse cannot measure.

```js
// src/utils/reportWebVitals.js
import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals';

const endpoint = '/api/vitals';  // self-hosted only — no third-party tracking

const report = metric => {
  const body = JSON.stringify({
    name:   metric.name,
    value:  metric.value,
    delta:  metric.delta,
    rating: metric.rating,
    // No user identifiers, no IP address stored server-side
  });
  (navigator.sendBeacon ?? fetch)(endpoint, body);
};

onCLS(report);
onINP(report);
onLCP(report);
onFCP(report);
onTTFB(report);
```

Cross-reference with Google CrUX data (no PII) for the domain after launch.

### 0.5 Bundle composition

```bash
npx source-map-explorer 'build/static/js/*.js' \
  --html docs/audit-baseline/bundle.html
```

Identify the three largest modules. These are candidates for lazy-loading or removal.

### 0.6 Screenshot baseline

Capture screenshots at 375 px, 768 px, and 1280 px in both light and dark themes for every representative route. Store in `docs/audit-baseline/screenshots/`. These become the visual regression baseline.

### 0.7 localStorage inventory

Document every key currently written by the app:

| Key | Written by | Schema version | Migration risk |
|---|---|---|---|
| `readQueue` | `readQueueSlice` | 1 | Moderate — card shape may change |
| `readingHistory` | `readingHistorySlice` | 1 | Low |
| `notes` | `notesSlice` | 1 | High — article IDs must stay stable |
| `highlights` | `highlightsSlice` | 1 | High |
| `userPrefs` | `userPrefsSlice` | 1 | Low |
| `muteFilters` | `muteFiltersSlice` | 1 | Low |
| `theme` | `useDarkMode` | 1 | None |
| `followedTopics` | new | — | New slice |
| `followedPublications` | new | — | New slice |
| `followedStories` | new | — | New slice |
| `contextFeedback` | new | — | New record |

Write migration tests before any schema changes (§14.5).

### 0.8 RSS and Atom verification

```bash
# Confirm the feed files exist and are valid XML
curl -s http://localhost:5000/rss.xml | xmllint --noout - && echo "RSS valid" || echo "RSS INVALID"
curl -s http://localhost:5000/atom.xml | xmllint --noout - && echo "Atom valid" || echo "Atom INVALID"
```

Fix any validation errors before Phase 10 (retention) begins. Do not claim the feeds exist until this test passes.

### 0.9 SEO and rendering model

For each route, record whether the initial HTML response contains meaningful content (headings, article text, metadata). CRA SPA currently returns an empty shell for all routes. Document this per route in `docs/audit-baseline/scores.md` as the baseline for the SSR migration.

---

## Phase 1 — Design System Foundation

### 1.1 Semantic colour tokens (`src/components/Themes.js`)

Add semantic roles on top of existing primitives. Do not rename or remove existing keys — only add new ones to avoid breaking existing components.

```js
const lightTheme = {
  // Existing primitives — unchanged
  body:          '#f3efe7',
  surface:       '#ece7dc',
  text:          '#16140f',
  textSecondary: '#6c665a',
  accent:        '#a8331f',
  border:        '#d8d2c4',
  background:    '#f3efe7',

  // Semantic additions
  paper:         '#f3efe7',
  paperSoft:     '#f8f5f0',
  surfaceRaised: '#ece7dc',
  ink:           '#16140f',
  textMuted:     '#6c665a',   // verify 4.5:1 contrast — Phase 13
  textFaint:     '#9c9284',
  textInverse:   '#f1ece2',
  accentHover:   '#8b2918',
  borderStrong:  '#c0b9ae',
  // Header: always background-color, never opacity on element
  headerBg:      '#f3efe7',
  focus:         '#a8331f',
  success:       '#3a6e44',
  warning:       '#8a6214',
  danger:        '#b53d2a',
};

const darkTheme = {
  // Existing primitives — unchanged
  body:          '#100f0d',
  surface:       '#191713',
  text:          '#f1ece2',
  textSecondary: '#928b7d',
  accent:        '#e2674a',
  border:        '#2a2722',
  background:    '#100f0d',

  // Semantic additions
  paper:         '#100f0d',
  paperSoft:     '#141210',
  surfaceRaised: '#1e1b17',
  ink:           '#f1ece2',
  textMuted:     '#928b7d',
  textFaint:     '#5a5248',
  textInverse:   '#16140f',
  accentHover:   '#e87a60',
  borderStrong:  '#3a3530',
  headerBg:      '#100f0d',
  focus:         '#e2674a',
  success:       '#4a8f59',
  warning:       '#c09230',
  danger:        '#d45840',
};
```

### 1.2 Motion tokens (`src/components/globalstyles.js`)

```css
:root {
  --dur-instant: 80ms;
  --dur-fast:    150ms;
  --dur-base:    220ms;
  --dur-slow:    300ms;
  --ease-out:    cubic-bezier(0, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.165, 0.84, 0.44, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}
```

All allowed motions (Journal 2.0 §4.5): 120–300ms state transitions, mode crossfade, save confirmation, menu reveal, Context Bridge connector, interactive-diagram motion.

Disallowed: constant section reveal, pointer trails, 3D decoration, scroll-jacking, long route transitions, animation that hides readable text before it appears.

### 1.3 Spacing scale

```css
:root {
  --sp-1: 4px;  --sp-2: 8px;   --sp-3: 12px;
  --sp-4: 16px; --sp-5: 24px;  --sp-6: 32px;
  --sp-7: 48px; --sp-8: 64px;  --sp-9: 96px;
}
```

### 1.4 Centralised breakpoints (`src/tokens/breakpoints.js`)

```js
export const bp = {
  sm:  '480px',
  md:  '768px',
  lg:  '1024px',
  xl:  '1280px',
  xxl: '1440px',
};
export const mq = {
  sm:  `@media (min-width: ${bp.sm})`,
  md:  `@media (min-width: ${bp.md})`,
  lg:  `@media (min-width: ${bp.lg})`,
  xl:  `@media (min-width: ${bp.xl})`,
  xxl: `@media (min-width: ${bp.xxl})`,
};
```

Replace all hardcoded media query strings throughout every component with imports from this file during each phase.

### 1.5 Fluid type scale (`globalstyles.js`)

```css
:root {
  --text-xs:   clamp(0.65rem, 0.60rem + 0.25vw, 0.75rem);
  --text-sm:   clamp(0.80rem, 0.74rem + 0.30vw, 0.90rem);
  --text-base: clamp(0.95rem, 0.90rem + 0.25vw, 1.05rem);
  --text-lg:   clamp(1.10rem, 1.00rem + 0.50vw, 1.25rem);
  --text-xl:   clamp(1.25rem, 1.10rem + 0.75vw, 1.50rem);
  --text-2xl:  clamp(1.50rem, 1.25rem + 1.25vw, 2.00rem);
  --text-3xl:  clamp(2.00rem, 1.60rem + 2.00vw, 3.00rem);
  --text-4xl:  clamp(2.80rem, 2.20rem + 3.00vw, 4.25rem);
}

.prose {
  font-family: var(--font-read);
  font-size:   clamp(1.05rem, 1.00rem + 0.50vw, 1.20rem);
  line-height: 1.75;
  max-width:   68ch;
}
```

JetBrains Mono: short labels only — source name, date, read time, category tag. Never full sentences, never the search input, never metadata blocks longer than a few words.

### 1.6 System dark mode detection (`src/components/useDarkMode.js`)

```js
const getInitialDark = () => {
  const stored = localStorage.getItem('theme');
  if (stored) return stored === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};
```

Add a `matchMedia` change listener that updates state only when the user has no stored manual preference.

### 1.7 Accessibility globals (`globalstyles.js`)

```css
.skip-link {
  position: fixed; top: -200%; left: var(--sp-4); z-index: 9999;
  background: ${p => p.theme.paper}; color: ${p => p.theme.ink};
  padding: var(--sp-2) var(--sp-4);
  border: 1px solid ${p => p.theme.border};
  font-family: var(--font-sans); font-size: var(--text-sm);
}
.skip-link:focus-visible { top: var(--sp-4); }

:focus-visible {
  outline: 2px solid ${p => p.theme.focus};
  outline-offset: 2px;
  border-radius: 2px;
}
:focus:not(:focus-visible) { outline: none; }
```

In `App.js`: `<a className="skip-link" href="#main-content">Skip to content</a>` as the first child. Add `id="main-content"` to the `<main>` element.

### 1.8 Font system decision

**Decision required before implementation — do not assume Inter is needed.**

Run the existing build with Fraunces, Newsreader, JetBrains Mono, and the system UI stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`) for all interface text (buttons, filters, search, summaries, utility labels). Evaluate visually at all breakpoints, light and dark, for two days.

If the system stack is adequate for interface text: do not add Inter. This saves one font request and avoids a licence issue.

If Inter is required: confirm the SIL OFL 1.1 licence permits self-hosting on `journalofficial.com` (it does, but document it explicitly). Download only the weights needed: 400 and 500, Latin subset, woff2 only.

**Self-host all confirmed fonts.** Do not use Google Fonts CDN in production (privacy and performance). Place files in `public/fonts/`.

`@font-face` declarations — `font-display` must be **inside** each rule:

```css
@font-face {
  font-family: 'Fraunces';
  src: url('/fonts/fraunces-variable.woff2') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC,
                 U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074,
                 U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215,
                 U+FEFF, U+FFFD;
}

@font-face {
  font-family: 'Newsreader';
  src: url('/fonts/newsreader-400.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: /* same Latin subset as above */;
}

@font-face {
  font-family: 'Newsreader';
  src: url('/fonts/newsreader-400-italic.woff2') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: swap;
  unicode-range: /* same */;
}

@font-face {
  font-family: 'JetBrains Mono';
  src: url('/fonts/jetbrains-mono-400.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: /* same */;
}
```

Preload maximum two fonts (more than two delay initial render):

```html
<!-- public/index.html — above-fold fonts only -->
<link rel="preload" as="font" type="font/woff2"
      href="/fonts/fraunces-variable.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2"
      href="/fonts/newsreader-400.woff2" crossorigin>
```

Fallbacks: Fraunces → `Georgia, "Times New Roman", serif`. Newsreader → `Georgia, serif`. JetBrains Mono → `ui-monospace, "Cascadia Code", Menlo, monospace`. System UI stack → no fallback needed; it is already the OS font.

---

## Phase 2 — Global Navigation (`src/components/Header.js`)

### 2.1 Header background — always fully opaque

The header element must never use a reduced-opacity rule. The `headerBg` token is set as `background-color`; text and interactive children are never affected by any opacity on the parent.

```js
const StyledHeader = styled.header`
  position: sticky;
  top: 0;
  z-index: 400;
  height: 64px;
  background-color: ${({ theme }) => theme.headerBg};
  border-bottom: 1px solid transparent;
  transition: border-color var(--dur-fast) var(--ease-out);
  &.scrolled { border-bottom-color: ${({ theme }) => theme.border}; }
`;
```

### 2.2 Scroll hysteresis

Prevents accidental hide/show from minor jitter. Exceptions must be checked first on every scroll event.

```js
const ALLOW_HIDE_AFTER  = 200;  // px — do not hide within first 200 px
const HIDE_ACCUMULATE   = 80;   // px — must scroll down ≥80 px to hide
let lastScrollY  = 0;
let accumDown    = 0;

const onScroll = () => {
  const y = window.scrollY;
  const delta = y - lastScrollY;
  lastScrollY = y;

  // Exceptions: never hide when these are true
  if (menuOpen || searchOpen || headerContainsFocus()) { show(); return; }

  if (y < ALLOW_HIDE_AFTER) { show(); accumDown = 0; return; }

  if (delta > 0) {         // scrolling down
    accumDown += delta;
    if (accumDown >= HIDE_ACCUMULATE) hide();
  } else {                 // any upward movement
    accumDown = 0;
    show();
  }
};

const headerContainsFocus = () =>
  headerRef.current?.contains(document.activeElement);
```

### 2.3 Desktop header (`≥ 768 px`)

```
JOURNAL.   Explainers   Newsroom   Blog   About         Search   Library
```

- Active nav item: `border-bottom: 2px solid ${theme.ink}` — not colour alone (WCAG 1.4.1)
- Theme toggle lives in the fullscreen menu, not the masthead
- Library collapses Saved, Read Later, History, Notes

### 2.4 Mobile header (`< 768 px`)

```
JOURNAL.                                        Search   Menu
```

- Height: `68px`. Touch targets: `min-width: 44px; min-height: 44px` (WCAG 2.5.8)
- No global Save button, no theme toggle, no bottom navigation bar

### 2.5 Product switcher

Shown on `/`, `/explainers`, `/news` only — not on article pages.

- Font: `var(--font-mono)`, `var(--text-xs)`, uppercase, `letter-spacing: 0.10em`
- Active indicator: underline plus slightly heavier weight — not colour alone
- Hides with same hysteresis as header; reappears on upward scroll

### 2.6 Reading progress bar (long-form pages only)

```css
.reading-progress {
  position: fixed; top: 0; left: 0; height: 2px;
  background: ${p => p.theme.accent}; z-index: 500;
  transform-origin: left;
  /* Width set via inline style from JS scroll ratio — no CSS transition */
}
```

Show on: `ExplainerPage`, `BlogPost`. Not on feeds or search.

### 2.7 Search keyboard shortcut

The `/` key opens the search overlay **only when** all of the following are true:

- `document.activeElement` is not a text-editable element: `INPUT`, `TEXTAREA`, `SELECT`, or any element with `[contenteditable]`
- No modifier key is active: `!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey`
- `event.defaultPrevented` is false
- `event.isComposing` is false (user is not mid-IME composition)

```js
useEffect(() => {
  const handler = e => {
    if (e.key !== '/') return;
    if (e.defaultPrevented || e.isComposing) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const tag = document.activeElement?.tagName;
    if (['INPUT','TEXTAREA','SELECT'].includes(tag)) return;
    if (document.activeElement?.isContentEditable) return;
    e.preventDefault();
    openSearch();
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}, []);
```

### 2.8 Search overlay accessibility

Do **not** place navigable links inside a `role="listbox"`. Use native list and links:

```html
<div role="dialog" aria-modal="true" aria-label="Search Journal">
  <input
    type="search"
    aria-label="Search Journal"
    aria-controls="search-results"
    style="font-family: var(--font-sans)"
  />
  <ul id="search-results">
    <!-- Result groups -->
    <li>
      <p class="group-label">UNDERSTAND</p>
      <ul>
        <li><a href="/explained/[slug]">[Explainer title]</a></li>
      </ul>
    </li>
  </ul>
</div>
```

- Focus trapped within dialog while open
- `Esc` closes; focus returns to the trigger element
- Recent searches (max 5, localStorage) shown when input is empty

---

## Phase 3 — Homepage

### 3.1 Viewport requirements

- **First viewport:** brand proposition and both primary CTAs visible without scrolling
- **By the second viewport:** meaningful editorial content has started
- No maximum page-length requirement — sections appear in full as content demands

### 3.2 Hero

```
Understand technology.
Follow what matters.

Original explainers and a focused Newsroom
for the ideas changing software.

[Explore Explainers]   [Open Newsroom]
```

- Headline: Fraunces `var(--text-4xl)`, `font-weight: 500`, `letter-spacing: -0.025em`, `line-height: 1.05`
- Subhead: Newsreader italic, `var(--text-lg)`, `color: ${theme.textMuted}`
- **One restrained motion on first load:** words rise once (`opacity: 0→1`, `translateY: 10px→0`, `var(--dur-slow)`, 60 ms stagger per word). Never repeats. Disabled by `prefers-reduced-motion`.
- Buttons: rectangular. Primary: `background: ${theme.ink}; color: ${theme.textInverse}`. Secondary: `border: 1px solid ${theme.ink}; background: transparent`.

### 3.3 Explanation-level demonstration

Show **one to two sentences** per level. Use `<fieldset>` / `<legend>` / `<input type="radio">`:

```html
<fieldset>
  <legend>Explanation level</legend>
  <label><input type="radio" name="demo-level" value="simple" checked> Simple</label>
  <label><input type="radio" name="demo-level" value="technical"> Technical</label>
  <label><input type="radio" name="demo-level" value="interview"> Interview Prep</label>
</fieldset>
<p role="status"><!-- One sentence describing the selected level --></p>
<div aria-live="polite"><!-- One to two sentence demo content --></div>
```

Content crossfades on change (`var(--dur-fast)`). No "ELI5" label.

### 3.4 Today in Technology

Intentional editorial hierarchy — not a bento grid:

- **Lead:** full-width or 8 of 12 columns; Fraunces `var(--text-2xl)`; image; 2-line description
- **Two secondary:** 6 of 12 columns each; Fraunces `var(--text-xl)`; small image; 1-line description
- **Three to five compact:** Inter `var(--text-base)`; no image; headline + publication + time

### 3.5 Context Bridge

One paired example on the homepage. See full spec in Phase 5.

### 3.6 Browse Topics

Full-width `<a>` rows — not card grid:

```
Artificial Intelligence   Ideas powering the AI shift   47 articles   →
Web Platform              How browsers and APIs work     32 articles   →
```

Each row: `border-top: 1px solid ${theme.border}`, `padding: var(--sp-4) 0`. Arrow translates `4px` right on hover/focus. Last row has `border-bottom`.

### 3.7 Remaining sections

- **Learning paths:** `<a>` elements — not tabs, not pills
- **Latest Blog essay:** labelled "Essay" or "Personal writing"
- **Newsletter / RSS:** inline, non-intrusive, no first-visit modal

---

## Phase 4 — Newsroom (`src/components/Main.js`, `ArticleCard.js`, `NewsLayout.js`)

### 4.1 Category navigation

Route links — implement as `<a>` elements inside `<nav>`, not ARIA tabs:

```html
<nav aria-label="Newsroom categories">
  <a href="/news"          aria-current="page">Recommended</a>
  <a href="/news/top">Top Stories</a>
  <a href="/news/tech">Technology</a>
  <a href="/news/business">Business</a>
  <a href="/news/science">Science</a>
</nav>
```

Active state: `border-bottom: 2px solid ${theme.ink}` — not colour alone. Horizontal scroll on mobile; hidden scrollbar.

### 4.2 Filter controls

In-page state changes — `<button>` elements (not links, not ARIA tabs):

```html
<button type="button" aria-pressed="true">Newest</button>
<button type="button" aria-haspopup="dialog">All publications ▾</button>
<button type="button" aria-haspopup="dialog">Any length ▾</button>
<button type="button" aria-haspopup="dialog">More filters</button>
```

Advanced filter: bottom sheet on mobile, popover on desktop. Font: `var(--font-sans)`.

### 4.3 Story card image alt text

- Redundant or decorative card image (headline is adjacent): `alt=""`
- Image adds information not in surrounding text: write a specific descriptive `alt`
- Never copy the headline into `alt`
- Never omit the `alt` attribute

### 4.4 Publication icons — no localStorage data-URI caching

**Preferred:** self-hosted curated icons downloaded at build time → `public/icons/sources/[domain].webp` at 32 × 32 px.

**Alternative:** first-party proxy route `/api/icon?domain=[domain]` — server fetches, resizes, caches at the CDN edge. All icon traffic remains on the Journal domain.

**Do not** store icon data URIs in localStorage.

**Fallback when no icon is available:** a 16 × 16 circle with the publication's initials in `var(--font-mono)`, `var(--text-xs)`, coloured using a consistent deterministic hash → one of four muted tones in the ink family. No external request.

```js
const getInitialColour = domain => {
  const palette = ['#6c665a', '#928b7d', '#9c9284', '#5a5248'];
  let hash = 0;
  for (let i = 0; i < domain.length; i++) hash = domain.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
};
```

### 4.5 Story card spec

```
[Icon 16px] The Verge  ·  2h  ·  4 min
Headline in Fraunces var(--text-xl), line-height 1.15
Description in var(--font-sans) var(--text-sm), color: textMuted
[☆ Save]   [··· More]
```

- Monospace labels (`The Verge · 2h · 4 min`): `var(--text-xs)`, `var(--font-mono)` — short inline only
- Headline width: fluid, container-determined — no fixed character count
- Save: always visible; `aria-pressed` toggled; quiet style; **never hover-only**
- Save animation: icon scales `1 → 1.2 → 1` (`var(--dur-fast)`, spring); toast confirms

### 4.6 Load more

Explicit user action — not automatic infinite scroll:

```html
<button type="button" class="load-more">Load more stories</button>
```

URL updates with offset landmark. Footer always reachable. "You're caught up" only when feed is genuinely exhausted.

### 4.7 Rendering strategy

- **Server-render:** `/news` landing, `/news/category/[id]`, `/news/publication/[id]`, substantial Related Coverage pages — initial content must be in HTML
- **Client-refresh:** hydrate and update feed on mount to stay current
- **`noindex, follow`:** personal feed permutations (sort/filter state), thin external preview pages

---

## Phase 5 — Context Bridge

### 5.1 Overview

The Context Bridge is Journal's one signature interaction (Journal 2.0 §4.4). It surfaces relationships between current news and foundational Explainers bidirectionally:

- News → Explainer: on External Story Preview, Related Coverage, and "Since Your Last Visit"
- Explainer → News: at the end of each Explainer article ("Relevant current stories")

### 5.2 Data model (`src/data/contextBridges.js`)

```js
{
  id: 'bridge-001',

  // Relationship classification
  relationshipType: 'explains-background',
  // Other values: 'directly-related' | 'applies-concept' | 'is-developed-by'

  // Five separate scoring dimensions — do not collapse into one number prematurely
  scoring: {
    semanticRelevance:    0.82,  // text-embedding cosine similarity, news ↔ explainer
    conceptualCoverage:   0.75,  // fraction of key news concepts covered by the explainer
    topicOverlap:         0.90,  // shared taxonomy tags (e.g. 'ai', 'agents')
    entityOverlap:        0.88,  // shared named entities (companies, products, people)
    freshness:            0.70,  // penalty if explainer is >12 months older without update
    // freshness ranks among equally relevant results only — not a relevance signal itself
    // do NOT use publication recency (when the news article was published) as a signal
    compositeScore:       0.82,  // weighted combination; weights set after calibration
  },

  // 0.70 is an initial hypothesis only — see §5.2 calibration
  thresholdUsed: 0.70,
  editorialOverride: false, // true = human-curated; always shown regardless of score
  hidden: false,            // editorial hide flag; hides without deleting

  newsStory: {
    id:            'story-abc',
    headline:      'New benchmark exposes weaknesses in AI coding agents',
    source:        'The Verge',
    url:           'https://...',
    publishedAt:   '2026-06-20T09:00:00Z',
    contentHash:   'sha256:abc123', // for link-health change detection
    lastVerified:  '2026-06-20T10:00:00Z',
    unavailable:   false,           // set true when URL returns 4xx/5xx
  },

  explainer: {
    slug:      'why-coding-agents-struggle',
    headline:  'Why coding agents struggle with real deployment workflows',
    topic:     'AI',
    readMinutes: 8,
    updatedAt: '2026-05-15T00:00:00Z',
  },
}
```

**Calibration process (before launch):**

1. Assemble an editorially labelled evaluation set: minimum 50 pairs, each marked `relevant` or `not-relevant` by a human editor
2. Run the scoring pipeline against the set at several threshold values (0.60, 0.65, 0.70, 0.75, 0.80)
3. Compute precision and recall at each threshold
4. Choose the threshold that maximises precision while maintaining acceptable recall — an irrelevant bridge is worse than no bridge
5. Document the chosen threshold and the evaluation set in `docs/context-bridge-calibration.md`
6. Recalibrate every quarter or after significant content volume changes

**Scoring rules:**

- `semanticRelevance`, `conceptualCoverage`, `topicOverlap`, `entityOverlap` are the relevance signals
- `freshness` is a ranking signal only — used to rank among bridges that already pass the relevance threshold; it does not affect whether a bridge is shown
- Publication recency (when the news article was published) is **not** a relevance or ranking signal; a 2-year-old news story that perfectly explains the concept is equally valid
- No bridge is shown if `compositeScore < calibratedThreshold` and `editorialOverride` is false
- When no bridge meets the threshold: hide the section entirely — no placeholder, no "loading", no empty state

### 5.3 User feedback — stored separately

User dismissal **must not** mutate the shared bridge record. Shared confidence values must remain stable for all users.

```js
// src/store/contextFeedbackSlice.js
const initialState = {
  dismissedIds: [],  // bridge IDs dismissed in this session
};
```

When a user clicks "Not relevant?":

1. Add `bridge.id` to `dismissedIds` in the slice (session-scoped or persisted to localStorage)
2. Hide the bridge in the UI for this user immediately
3. Optionally: send an anonymous signal to the server via `POST /api/context-feedback` with `{ bridgeId, action: 'dismissed' }` — no user identifier

```html
<button type="button" class="bridge-feedback"
        aria-label="Report this connection as not relevant">
  Not relevant?
</button>
```

### 5.4 Analytics (`src/utils/bridgeAnalytics.js`)

Track these six signals per bridge. Distinguish editorial from automatic in every report:

```js
const trackBridgeEvent = (bridgeId, eventType, isEditorial) => {
  // eventType values:
  // 'impression'           — bridge rendered in viewport
  // 'news-click'           — user clicked the news story side
  // 'explainer-click'      — user clicked the Explainer side
  // 'dismissed'            — user clicked "Not relevant?"
  // 'explainer-completion' — user reached end of linked Explainer
  // 'news-completion'      — user reached end of linked news preview

  sendAnalyticsEvent({
    event:       eventType,
    bridgeId,
    isEditorial, // true | false — editorial vs. automatic; never aggregate these together
    timestamp:   Date.now(),
  });
};
```

Analytics must be privacy-respecting: no user identifiers, no IP storage, self-hosted or anonymised. Do not conflate editorial and automatic match performance in dashboards.

### 5.5 Editorial tooling (`src/admin/ContextBridgeEditor`)

Before relying on automated matching, provide editorial tools within the Studio (`/studio`) to:

| Capability | Description |
|---|---|
| Search stories | Full-text search across Newsroom stories |
| Search Explainers | Full-text search across Explainers |
| Create relationship | Select one news story + one Explainer + relationship type |
| Choose type | `explains-background`, `directly-related`, `applies-concept`, `is-developed-by` |
| Add rationale | Free-text editorial note explaining the connection |
| Set priority | Integer 1–10; higher-priority bridges shown first when multiple exist |
| Review automatic | Queue of auto-generated bridges awaiting editorial approval/rejection |
| Override score | Set `editorialOverride: true`; always shown regardless of score |
| Disable / hide | Set `hidden: true`; bridge suppressed without deletion |
| Preview | Show both directions: how bridge appears on the News side and the Explainer side |

### 5.6 Content freshness metadata

Add to every Explainer and Blog post's data record:

```js
{
  publishedAt:  '2025-01-10',
  updatedAt:    '2026-05-15',    // last substantive content change
  reviewedAt:   '2026-06-01',    // last editorial accuracy review
  freshnessStatus: null,
  // freshnessStatus values (optional, set only when genuinely applicable):
  // 'developing'   — topic is actively evolving; content checked frequently
  // 'stable'       — well-established; unlikely to need updates
  // 'archived'     — no longer maintained; may be outdated
}
```

**Display rules:**

- Show `Updated [date]` only when `updatedAt` is meaningfully more recent than `publishedAt`
- Show `Reviewed [date]` only when `reviewedAt` exists
- Never show alarmist "this content may be outdated" warnings by default
- `freshnessStatus: 'archived'` may show a quiet notice: "This article is no longer actively maintained"
- `freshnessStatus: 'developing'` may show: "This topic is evolving — check back for updates"

### 5.7 External link health process

A scheduled GitHub Actions workflow runs daily:

```yaml
# .github/workflows/link-health.yml
on:
  schedule:
    - cron: '0 6 * * *'   # 06:00 UTC daily
jobs:
  check-links:
    steps:
      - run: node scripts/check-link-health.js
```

`scripts/check-link-health.js` checks every `newsStory.url` in bridge records:

| Condition | Action |
|---|---|
| 200 OK, same canonical | Update `lastVerified`; no change |
| 301/308 permanent redirect | Update `newsStory.url` to final destination |
| 404 / 410 Gone | Set `newsStory.unavailable: true`; bridge hidden |
| 5xx error | Log; retry next day; set `unavailable` after 3 consecutive failures |
| Publisher domain changed | Flag for editorial review |
| `contentHash` changed | Flag for editorial review — story may have been significantly edited |
| Image URL broken | Log; `ImageWithFallback` component handles graceful fallback |

Results logged to `docs/link-health/YYYY-MM-DD.json`. Send a summary notification to the editor's email on failure.

### 5.8 Visual presentation

```
┌────────────────────────────────────────────────────────┐
│  WHAT IS HAPPENING                                     │
│  ───────────────────────────                           │
│  New benchmark exposes weaknesses in AI coding agents  │
│  The Verge · 3 min read          [☆ Save]             │
│                                                        │
│        │  (thin vertical rule, 24px height)            │
│                                                        │
│  UNDERSTAND IT                                         │
│  ───────────────────────────                           │
│  Why coding agents struggle with real deployment       │
│  Journal Explainer · 8 min read                        │
│                                                        │
│                                    [Not relevant?]     │
└────────────────────────────────────────────────────────┘
```

Section labels: `var(--font-mono)`, `var(--text-xs)`, uppercase.

Connector animation fires on **hover, focus, and touch** — not hover only:

```css
.bridge-connector {
  width: 1px;
  height: 0;
  background: ${p => p.theme.border};
  transition: height var(--dur-base) var(--ease-out);
}
.bridge:hover .bridge-connector,
.bridge:focus-within .bridge-connector {
  height: 24px;
}
```

Hidden entirely when no bridge meets the threshold.

---

## Phase 6 — Article Detail / External Story Preview (`src/components/ArticleDetail.js`)

### 6.1 Reading layout

```
Breadcrumb: Newsroom > Technology
─────────────────────────────────────────────
FROM THE VERGE                    [if external]
Headline — Fraunces var(--text-3xl), fluid
Description — Newsreader italic var(--text-lg)
Author · Date · 4 min read
[☆ Save]  [+ Read Later]  [↑ Share]
─────────────────────────────────────────────
Body — Newsreader, max-width 68ch, 1.75 line-height
```

- Headline width: fluid, container-determined — no fixed character-count cap
- Action row: always visible above body; not a fixed bottom toolbar
- Reading progress bar: 2 px top, JS-driven, no CSS transition

### 6.2 External story preview structure (Journal 2.0 §12)

Always visible controls in the same position regardless of story sensitivity:

1. `← Back to Newsroom`
2. `FROM [PUBLICATION NAME]` — mono, `var(--text-xs)`, uppercase
3. Original headline — Fraunces `var(--text-3xl)`
4. Original description + original author + original date
5. **[☆ Save] [+ Read Later] [↑ Share]** — consistent position on every story type
6. Image with caption and attribution
7. Summary (see §6.3)
8. Story preview — ends on a complete sentence; explains the full article is at source
9. `Read the complete article at [Publication] ↗` — prominent primary CTA
10. Other publications covering this story
11. Related Journal Explainer (Context Bridge — only if score ≥ calibrated threshold or editorial override)
12. `← Back to Newsroom`

**Sensitive stories** (death, disasters, crime, health): restrain animation, accent colour intensity, and decorative elements. Keep controls (Save, Read Later, Share, original-source CTA) in the **same positions** as standard stories — do not hide, move, or deprioritise them.

### 6.3 Summary disclosure

Distinguish three separate timestamps. Never use "Last checked" without a defined meaning:

```
Summary generated from source content

  Source fetched:  20 Jun 2026, 09:42 UTC
  Summary created: 20 Jun 2026, 09:43 UTC
  Reviewed:        20 Jun 2026, 11:00 UTC   ← show only when true

[Report a problem with this summary]
```

If no editorial review: omit the Reviewed line entirely.

### 6.4 Text Highlight-to-Note

Deferred. Resume when `HighlightTooltip.js` passes tests for:
- Touch selection on mobile
- Keyboard selection
- React re-render stability (highlights survive state updates)

---

## Phase 7 — Explainers (`src/components/explainers/`)

### 7.1 Explanation-level selector and URL behaviour

```html
<fieldset>
  <legend class="sr-only">Explanation level</legend>
  <label><input type="radio" name="level" value="simple" checked> Simple</label>
  <label><input type="radio" name="level" value="technical"> Technical</label>
  <label><input type="radio" name="level" value="interview"> Interview Prep</label>
</fieldset>
<p class="level-hint" role="status"><!-- One sentence about the selected level --></p>
```

**URL behaviour:**

| Scenario | Behaviour |
|---|---|
| Canonical URL | Always `/explained/[slug]` — no level parameter |
| Sharing with level | `/explained/[slug]?level=technical` — shareable, not indexed |
| Server-rendered default | Deterministic: use stored `localStorage` preference if available; otherwise `simple` |
| Switching levels | `history.replaceState` — does not add to browser history; back button unaffected |
| Section anchors | Preserve `#section-id` across level switches where the section exists in the new level; scroll to body top if section absent |
| Indexing | Level variants carry `<link rel="canonical" href="/explained/[slug]">` — not independently indexed |

Content crossfades on change (`var(--dur-fast)`). No page reload.

### 7.2 Interactive demonstrations

- Load only when within 200 px of viewport (`IntersectionObserver`)
- Fixed-size `aspect-ratio` or explicit `height` placeholder — prevents CLS
- **Every interactive must have a visible static explanation for all users.** The static content (diagram, text summary, or key conclusion) must be visible alongside or before the interactive. It is not sufficient to reserve static content for screen readers or no-JavaScript environments; sighted users must also be able to read the explanation without interacting.
- Keyboard operable, touch operable, Reset button
- `aria-label` on all controls; screen-reader text for current state
- Does not block initial article render

### 7.3 Explainer ending — capability set

Treat the following as **available capabilities**, not a mandatory fixed sequence. Omit sections that are not relevant; reorder based on editorial flow. Never render an empty section or a "nothing here yet" placeholder.

**Capabilities:**

- **Key Takeaways:** Include on every Explainer. 3–5 bullets.
- **Sources and Further Reading:** Include on every Explainer.
- **Feedback:** "Was this useful?" with three options — **Yes / Partly / Not really**
- **Continue Learning:** 2–3 related Explainers. Omit if no closely related content exists.
- **Relevant Current Stories (Context Bridge):** Omit if no bridge meets the threshold.
- **Previous / Next in Topic:** Include when topic sequence exists.
- **Author Block:** Name, short bio, avatar. Include on every Explainer.
- **Newsletter / RSS Invitation:** Inline, non-intrusive. Include on every Explainer.

### 7.4 Topic pages

Server-rendered, indexable. Each topic page includes: plain-language introduction, "Start here" recommended reading path, prerequisites, related current news (Context Bridge), related topics. All of these hide gracefully when content is absent.

---

## Phase 8 — Blog (`src/components/blog/`)

### 8.1 Blog home

Structure:
- One featured essay: full-width, Fraunces headline, description, date, read time, labelled "Essay"
- Two secondary essays: 50/50 grid
- Archive: rule-separated list rows — not card grid

Tag navigation: `<a>` elements to tag pages (`/blog/tag/[tag]`). No permanent kinetic marquee (Journal 2.0 §14).

### 8.2 Essay page — author information

**Compact byline near the title** — one line:

```
Mriganka Bora  ·  10 January 2026  ·  Updated 15 June 2026  ·  8 min read
```

**One expanded author block at the end** — only one instance:

```
[Avatar]  Mriganka Bora
          One to two sentence bio.
          [Twitter] [GitHub] [RSS]
```

Do not duplicate the expanded author block elsewhere on the page.

### 8.3 Essay page — other elements

- Sticky TOC (≥ 1024 px): active section `border-left: 2px solid ${theme.accent}; color: ${theme.accent}`
- Drop caps: only on essays with `data-drop-cap="true"` — not global
- Related essays: hidden when no relevant match exists
- Previous / Next essay; Newsletter / RSS invitation

---

## Phase 9 — Search

One search across Explainers, Newsroom, Related Coverage, Blog, Topics, Publications.

Results grouped by intent:

```
UNDERSTAND
[Explainer result × up to 3]

WHAT IS HAPPENING
[News result × up to 3]

PERSONAL WRITING
[Blog essay × up to 2]

TOPICS AND PUBLICATIONS
[Topic links]  [Publication links]
```

- Search input: `var(--font-sans)` — not monospace
- Query highlighting: `<mark>` styled with `background: [accent at 15% opacity]`
- Result URL: `/search?q=[query]` — shareable; `noindex, follow`
- No automatic redirect from a search query to a single matching result
- Empty state: suggestions for related topics

---

## Phase 10 — Library and Retention

Routes: `/library/saved`, `/library/read-later`, `/library/history`, `/library/notes`

All Library routes: `noindex, nofollow`.

### 10.1 Saved

Compact rule-separated list. "New coverage since you saved this" badge where applicable.

### 10.2 Read Later

Same layout as Saved. Separate intent — items the user plans to read soon.

### 10.3 History

Three sections: Recently Viewed / Completed / **Continue Reading** (articles read 10–90%, position restored on re-open; cleared at 90%+).

### 10.4 Notes

Indexed by article (title + thumbnail). Search within notes. Notes private — never transmitted to any server.

### 10.5 Follow system (`src/store/followSlice.js`)

```js
{
  followedTopics:       ['ai', 'web-platform'],
  followedPublications: ['the-verge', 'wired'],
  followedStories:      ['story-id-abc'],  // developing coverage
}
```

```html
<button type="button" aria-pressed="false">Follow</button>
```

- **Follow Topic:** available on topic pages and next to topic labels in article headers
- **Follow Publication:** available on publication pages and next to source names in story cards
- **Follow Developing Story:** available on Related Coverage pages

### 10.6 Since Your Last Visit

Shown on homepage (after first visit) and Library home. Only meaningful updates:

- New reporting in a followed developing story
- New article in a followed topic
- New Newsroom story related to a saved Explainer (Context Bridge threshold met)
- Updated Explainer previously read

Hide section entirely when no meaningful updates exist.

### 10.7 Continue Reading

After reading 10% of an article body, store `{ articleId, scrollRatio }` in history. On re-open, restore scroll position. Clear the entry when 90%+ is reached.

### 10.8 Email and RSS specification

**RSS / Atom verification (Phase 0 §0.8 required before claiming feeds exist):**

```bash
curl -s http://localhost:5000/rss.xml | xmllint --noout -
curl -s http://localhost:5000/atom.xml | xmllint --noout -
```

Fix any validation errors before enabling email subscription.

**Email operations specification:**

| Requirement | Detail |
|---|---|
| Provider | Self-hosted (Listmonk) or privacy-respecting service (Buttondown, EmailOctopus) — not platforms that profile subscribers for third-party advertising |
| Opt-in flow | Double opt-in: subscribe form → confirmation email with unique token → click to confirm → confirmed |
| Consent recording | Store: timestamp of confirmation, form source, IP address (server-side, hashed), subscription type |
| Unsubscribe | One-click in every email footer; honour within 24 hours; no re-confirm required |
| Frequency preferences | Weekly digest (default); optional daily brief; user-controlled via preferences page |
| Delivery failures | Hard bounce → immediate suppression; soft bounce × 3 → suppression; log all failures |
| Suppression lists | Maintain and honour global suppression; check before every send |
| Duplicate-send prevention | Idempotent send keys per digest edition; log sent status before dispatching |
| Privacy | No tracking pixels; plain-text equivalent; no list-sharing or sale |
| Template testing | Test in: Gmail, Apple Mail, Outlook, iOS Mail, Android Gmail at both light and dark |

**Do not** automatically subscribe users. No first-visit modal. Inline invitation only.

No streaks, points, urgency language, or guilt framing in any retention communication.

---

## Phase 11 — SEO and Rendering Architecture

### 11.1 Architecture proof of concept

Treat React Router v7 Framework Mode as a **candidate**, not an automatic choice. Build a PoC branch that proves all of the following:

1. SSR of an Explainer article: full content present in HTML response
2. SSR of a topic page
3. Server-rendered initial Newsroom feed: first batch in HTML; client updates on mount
4. styled-components SSR: `ServerStyleSheet` with zero style-mismatch hydration warnings
5. Per-route `<title>`, `<meta name="description">`, `<link rel="canonical">` injected in `<head>`
6. Zero React hydration warnings in browser console
7. Production build deployable to current Vercel configuration without custom server

If any step fails: evaluate Vite + vite-plugin-ssr, Gatsby, or Next.js before committing. Document the chosen option with trade-offs in `docs/ARCHITECTURE.md`.

### 11.2 Content freshness requirements (architecture-neutral)

Define freshness behaviourally. Map to the selected framework only after the PoC.

| Content type | Generation model | Maximum staleness | Refresh on change | On-demand regeneration |
|---|---|---|---|---|
| Explainer articles | Ahead of requests | None (stable) | On content update | Optional |
| Blog essays | Ahead of requests | None | On content update | Optional |
| Topic pages | Ahead of requests | 1 hour | On new explainer | Optional |
| Newsroom landing | Ahead of requests + client | 5 minutes | Client refresh on mount | No |
| News category pages | Ahead of requests + client | 5 minutes | Client refresh | No |
| Related Coverage | Client + cache | 15 minutes | Client refresh | Optional |

Do not use "SSG + revalidate" or "ISR" or other framework-specific terminology until the architecture is selected.

### 11.3 Route render and index strategy

| Route | Initial HTML | Robots |
|---|---|---|
| `/` | Server-rendered | `index, follow` |
| `/explained/[slug]` | Generated ahead + refresh on update | `index, follow` |
| `/explained/[slug]?level=*` | Canonical redirect to base slug | `noindex, follow` |
| `/topic/[id]` | Server-rendered | `index, follow` |
| `/blog/[slug]` | Generated ahead | `index, follow` |
| `/news` | Server initial + client | `index, follow` |
| `/news/category/[id]` | Server-rendered | `index, follow` |
| `/news/publication/[id]` | Server-rendered | `index, follow` |
| `/news/article/[id]` | Client (thin preview) | `noindex, follow` |
| `/search` | Client | `noindex, follow` |
| `/library/*` | Client | `noindex, nofollow` |
| `/studio/*` | Client | `noindex, nofollow` |

### 11.4 Redirects — permanent HTTP 301 / 308 only

Remove any `<Redirect>` component requirements. Use permanent server-level redirects:

**On Vercel** (`vercel.json`):

```json
{
  "redirects": [
    { "source": "/tech", "destination": "/news/tech", "permanent": true },
    { "source": "/category/:id", "destination": "/news/category/:id", "permanent": true },
    { "source": "/article/:id", "destination": "/news/article/:id", "permanent": true },
    { "source": "/saved", "destination": "/library/saved", "permanent": true },
    { "source": "/queue", "destination": "/library/read-later", "permanent": true },
    { "source": "/radar/:rest*", "destination": "/studio/:rest*", "permanent": true }
  ]
}
```

Rules:
- Every legacy URL must return `301` or `308`, not `200` or `404`
- No redirect chains: A → B → C must become A → C in a single hop
- Test every legacy URL listed in the existing route file after migration
- Update all internal links to point to final URLs before launch

### 11.5 Structured data

Every server-rendered Explainer and Blog page:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "...",
  "description": "...",
  "image": "https://journalofficial.com/og/[slug].jpg",
  "author": { "@type": "Person", "name": "Mriganka Bora",
              "url": "https://journalofficial.com/about/author" },
  "datePublished": "2026-01-10",
  "dateModified": "2026-06-15",
  "publisher": {
    "@type": "Organization",
    "name": "Journal",
    "url": "https://journalofficial.com"
  }
}
</script>
```

Additionally: `BreadcrumbList` on article pages; `WebSite` with `SearchAction` on homepage.

---

## Phase 12 — Performance

### 12.1 Targets

| Metric | Target | Tool |
|---|---|---|
| Lighthouse Performance (mobile, lab median of 3) | ≥ 95 | Lighthouse CI |
| Lighthouse Accessibility | 100 | Lighthouse CI |
| Lighthouse SEO | 100 per indexable route | Lighthouse CI |
| LCP (lab) | < 2.0 s | Lighthouse |
| TBT (lab) | < 150 ms | Lighthouse |
| CLS (lab) | < 0.05 | Lighthouse |
| INP (field RUM) | < 150 ms | web-vitals |

### 12.2 Image transformation pipeline

At build time or via serverless function, generate optimised variants:

```
public/img/[slug]-400.avif   public/img/[slug]-400.webp
public/img/[slug]-800.avif   public/img/[slug]-800.webp
public/img/[slug]-1200.avif  public/img/[slug]-1200.webp
public/img/[slug]-800.jpg    (JPEG fallback)
```

Serve with `<picture>`:

```html
<picture>
  <source type="image/avif"
    srcset="/img/slug-400.avif 400w, /img/slug-800.avif 800w, /img/slug-1200.avif 1200w"
    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 800px">
  <source type="image/webp"
    srcset="/img/slug-400.webp 400w, /img/slug-800.webp 800w, /img/slug-1200.webp 1200w"
    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 800px">
  <img src="/img/slug-800.jpg" alt="" width="800" height="450" loading="lazy">
</picture>
```

**LCP image only** (identified per route with Lighthouse): `loading="eager"` + `fetchpriority="high"`. All other images: `loading="lazy"`. Every image must have explicit `width` and `height` to prevent CLS.

### 12.3 JavaScript code splitting

**Do not** apply `React.lazy()` blanket to primary route components such as `BlogPost`, `ExplainerPage`, or `Main`. The selected SSR framework manages route-level code splitting automatically.

Apply `React.lazy()` **explicitly only** to:

- All 15 Explainer interactive demo components (already done — keep)
- Advanced filter / popover components not needed on initial paint (e.g. `MuteSettingsPage`, `KeywordMuteDialog`)
- The notes editor panel (`NotePanel.js`) — loaded only when a note is opened
- Charts or visualisations loaded below the fold
- The full `RadarHome` and `RadarPostPage` (Studio — not primary routes)

### 12.4 Service worker — registration remains disabled

The existing service worker registration is commented out in `src/index.js`. **Do not uncomment it.** 

Create `docs/SERVICE_WORKER_DESIGN.md` before any registration. That document must cover:

| Topic | Questions to answer |
|---|---|
| Versioning | How does the browser detect a new SW version? What triggers an update? |
| Invalidation | How are stale caches cleared when a deployment changes files? |
| Eviction | What is the maximum cache size? What is the eviction policy (LRU, TTL)? |
| Storage limits | What happens when the browser quota is exceeded? |
| Release updates | Does the user see a "new version available" prompt? How is it dismissed? |
| News feed freshness | The Newsroom feed must never be served stale. How is this prevented? |
| API failures | What happens when the news API is unavailable? Which pages degrade gracefully? |
| Private data | Library, Notes, and History must never be written to a cache accessible to other users or origins. How is this enforced? |
| Rollback behaviour | How does a bad SW deployment get rolled back? How are users on the bad version recovered? |

Enable the service worker only after this document is written and reviewed.

---

## Phase 13 — Accessibility

### 13.1 Required fixes by component

| Component | Violation | Fix |
|---|---|---|
| `Header.js` | Mobile menu toggle missing `aria-expanded` | Add `aria-expanded={isMenuOpen}` |
| `NewsLayout.js` | Active category link missing `aria-current` | Add `aria-current="page"` on active `<a>` |
| `ArticleCard.js` | Image alt policy inconsistent | Apply §4.3 policy to all card variants |
| `EmptyState.js` | Decorative SVG icons not hidden from AT | Add `aria-hidden="true"` on all decorative SVG |
| `ToastStack.js` | Not announced to screen readers | Add `role="status"`, `aria-live="polite"` |
| `BiasLabel.jsx` | Colour-only meaning; no public methodology | Remove from all cards until §13.2 complete |
| All icon-only `<IconButton>` | No accessible label | Add `aria-label` to every icon-only button |
| `ArticleDetail.js` | No `<article>` landmark | Wrap article body in `<article>` |
| Search overlay | Missing dialog semantics | Add `role="dialog"`, `aria-modal="true"`, focus trap |
| Explanation-level selector | Currently styled buttons — not radio semantics | Rebuild as `<fieldset>`/`<legend>`/`<input type="radio">` |
| Newsroom category nav | Not a nav landmark | Wrap in `<nav aria-label="Newsroom categories">` |

### 13.2 Bias labels

Remove `BiasLabel.jsx` from all card and article displays immediately. Do not re-enable until `/about/source-methodology` is live and covers all Journal 2.0 §13 requirements: data provider, rating criteria, scope (publication vs. article), review frequency, dispute process, geographic limitations, known uncertainty.

### 13.3 Colour contrast

Minimum 4.5:1 for normal text; 3:1 for large text and UI components:

| Pair | Status |
|---|---|
| `textMuted` `#6c665a` on `paper` `#f3efe7` | **Verify** — borderline |
| `accent` `#a8331f` on `paper` | **Verify** for large text use cases |
| `textFaint` `#9c9284` on `paper` | Likely fails — do not use for meaningful text |
| Dark mode `textMuted` `#928b7d` on `paper` `#100f0d` | **Verify** |

Failing pairs must be darkened (light theme) or lightened (dark theme) by one step.

### 13.4 Keyboard navigation

- All filter popovers: `Enter`/`Space` open, `Esc` close, `↑↓` navigate options
- Search overlay: `Tab` cycles results and close button; `Esc` closes; focus returns to trigger
- `/` shortcut: obeys all conditions in §2.7

---

## Phase 14 — Complete Delivery Plan

### 14.1 Implementation order and dependency graph

```
Phase 0 (Audit)
│
├── [GATE: Phase 0 approval] ─────────────────────────────────────────┐
│                                                                      │
Phase 1 (Design system)                                               │
│                                                                      │
Phase 13 (Accessibility fixes — no UI changes, only ARIA/semantics)  │
│                                                                      │
Phase 2 (Navigation)                                                  │
│                                                                      │
Phase 3 (Homepage)                                                    │
│                                                                      │
Phase 4 (Newsroom cards and feed)                                     │
│                                                                      │
Phase 6 (Article and external story detail)                           │
│                                                                      │
Phase 7 (Explainers)                                                  │
│                                                                      │
Phase 8 (Blog)                                                        │
│                                                                      │
Phase 9 (Search)                                                      │
│                                                                      │
Phase 10 (Library and retention)                                      │
│                                                                      │
Phase 5 (Context Bridge — depends on Newsroom + Explainers done)      │
│                                                                      │
├── [GATE: Architecture PoC] ──────────────────────────────────────────┤
│                                                                      │
Phase 11 (SSR migration — only after PoC gate passes)                 │
│                                                                      │
Phase 12 (Performance: image pipeline, fonts, SW design doc)          │
│                                                                      │
Phase 14 CI gates setup (parallel with Phase 12)                      │
│                                                                      │
└── [GATE: Pre-release] ───────────────────────────────────────────────┘
                                                │
                                          Production deploy
                                                │
                                    [GATE: Post-release verification]
```

### 14.2 Realistic estimates

| Phase | Work | Estimate |
|---|---|---|
| 0 | Audit | 2 days |
| 1 | Design system | 2 days |
| 13 | Accessibility fixes | 2 days |
| 2 | Navigation | 1 day |
| 3 | Homepage | 2 days |
| 4 | Newsroom cards | 2 days |
| 6 | Article detail | 1 day |
| 7 | Explainers | 2 days |
| 8 | Blog | 1 day |
| 9 | Search | 1 day |
| 10 | Library and retention | 2 days |
| 5 | Context Bridge + editorial tooling | 3 days |
| 11 | Architecture PoC | 2–3 days |
| 11 | SSR migration (after PoC) | 4–5 days |
| 12 | Performance | 2 days |
| CI gates | Scripts and workflow | 2 days |
| **Total** | | **~4–5 weeks** |

### 14.3 End-to-end critical flow tests (Playwright)

File: `e2e/critical-flows.spec.ts`

```
Flow 1: Homepage orientation
  - Load /
  - Confirm "Explainers" and "Newsroom" are visible within 5 seconds
  - Confirm both are reachable by clicking (no menu required)

Flow 2: Search with keyboard
  - Press /
  - Confirm search overlay opens
  - Type a known query
  - Navigate results with Tab
  - Press Enter on a result
  - Confirm navigation to result page

Flow 3: Save a story and find it in Library
  - Open a news story card
  - Click Save (☆)
  - Confirm toast confirmation appears
  - Navigate to /library/saved
  - Confirm the story appears in the list

Flow 4: Explanation level switching
  - Open /explained/[slug]
  - Confirm default level is rendered (Simple)
  - Switch to Technical
  - Confirm content changes without page reload
  - Confirm URL updated to ?level=technical
  - Press browser Back — confirm URL reverts (replaceState behaviour)

Flow 5: External story preview
  - Open /news/article/[id]
  - Confirm "FROM [PUBLICATION]" label visible
  - Confirm "Read the complete article at [Publication] ↗" link present and correct

Flow 6: Context Bridge interaction
  - Load a page with a Context Bridge
  - Tab to the bridge element
  - Confirm connector animation fires on focus
  - Click "Not relevant?"
  - Confirm bridge is hidden
```

### 14.4 Automated accessibility tests (axe)

Run per representative route on every CI build. Zero critical or serious violations permitted to merge.

```bash
# scripts/run-axe.sh
ROUTES=(/ /explained/test /news /blog/test /topic/test /library/saved /search)
for ROUTE in "${ROUTES[@]}"; do
  npx axe-cli "http://localhost:5000$ROUTE" --exit
done
```

### 14.5 Metadata and structured data validation

`scripts/validate-metadata.js` — run on every CI build:

For each indexable route:
- `<title>` is present and route-specific (not the default CRA "React App")
- `<meta name="description">` is present and route-specific
- `<link rel="canonical">` is present and correct
- `application/ld+json` is present on article routes and validates against schema.org `Article`

### 14.6 localStorage migration tests

`src/store/__tests__/migration.test.js` — run on every CI build:

For each slice that changes schema:
1. Seed localStorage with the old schema version
2. Mount the app
3. Assert that data is readable and correctly migrated to the new schema
4. Assert that no data is lost

### 14.7 Direct-route and no-JavaScript validation

`scripts/check-direct-routes.js` — run on every CI build for SSR routes only:

```js
// Fetch each SSR route with curl / node-fetch, no JavaScript
// Assert:
// - HTTP 200 response
// - <h1> element present in response body
// - <title> element present and route-specific
// - <meta name="description"> present
// - Primary article content present (for article routes)
```

### 14.8 Initial HTML / no-JS content validation

Separate from direct-route check: confirms that a browser with JavaScript disabled can read the primary content of each SSR page. Use `puppeteer` with JavaScript disabled.

### 14.9 Visual regression

Runs on pull requests only (not on every push — too slow):

```yaml
- uses: chromaui/action@v1
  if: github.event_name == 'pull_request'
  with:
    projectToken: ${{ secrets.CHROMATIC_TOKEN }}
    buildScriptName: build
```

Baseline captured in Phase 0 (§0.6). Diffs reviewed before merging PRs that touch visual components.

### 14.10 Broken-link checking

`scripts/check-link-health.js` — runs daily via GitHub Actions cron (§5.7). Also run manually before each major release.

Additional pre-release check: verify all internal links on indexable pages resolve to 200.

### 14.11 Bundle size budgets

`.bundlesizerc.json` — set budgets based on Phase 0 baseline + 10% buffer:

```json
{
  "files": [
    { "path": "build/static/js/main.*.js", "maxSize": "120 kB" },
    { "path": "build/static/js/*.chunk.js", "maxSize": "80 kB" },
    { "path": "build/static/css/main.*.css", "maxSize": "30 kB" }
  ]
}
```

Update budgets after each phase as the bundle stabilises.

### 14.12 Hydration warning detection

`scripts/check-hydration.js` — run on every CI build for SSR routes:

```js
// Launch Puppeteer; intercept console.error and console.warn
// Navigate to each SSR route
// Assert zero messages matching:
//   /Warning: An update to .* inside a test was not wrapped/
//   /Warning: Prop `.*` did not match/
//   /Warning: Expected server HTML to contain/
//   /Warning: Text content did not match/
```

### 14.13 CI workflow (`.github/workflows/quality.yml`)

```yaml
name: Quality Gates
on: [push, pull_request]
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run build
      - run: npx serve -s build -l 5000 &
      - run: npx wait-on http://localhost:5000

      - name: Lighthouse CI
        uses: treosh/lighthouse-ci-action@v10
        with:
          urls: |
            http://localhost:5000/
            http://localhost:5000/explained/test
            http://localhost:5000/news
            http://localhost:5000/blog/test
          budgetPath: .lighthouse-budget.json
          numberOfRuns: 3
          uploadArtifacts: true

      - name: Accessibility (axe)
        run: bash scripts/run-axe.sh

      - name: Metadata and structured data
        run: node scripts/validate-metadata.js

      - name: No-JavaScript content
        run: node scripts/check-no-js.js

      - name: Direct-route check
        run: node scripts/check-direct-routes.js

      - name: localStorage migration
        run: npm test -- --testPathPattern=migration --watchAll=false

      - name: Hydration warnings
        run: node scripts/check-hydration.js

      - name: Bundle budgets
        run: npx bundlesize

      - name: E2E critical flows
        run: npx playwright test

      - name: Visual regression
        if: github.event_name == 'pull_request'
        uses: chromaui/action@v1
        with:
          projectToken: ${{ secrets.CHROMATIC_TOKEN }}
```

### 14.14 Migration rollback plan

Before any SSR migration begins:

1. Tag the last working CRA build: `git tag pre-ssr-baseline`
2. Create a fallback branch: `fallback/cra-spa`
3. During migration: run both builds in staging simultaneously; smoke-test all routes on both
4. Rollback procedure: `git checkout fallback/cra-spa && git push -u origin fallback/cra-spa && vercel deploy --prod` — target < 5 minutes to production
5. If localStorage schema changed: migration scripts run client-side on first load; test with old data snapshots from Phase 0 inventory

### 14.15 Deployment verification

After every production deploy:

```bash
# Automated smoke test (< 2 minutes)
node scripts/smoke-test.js
# Checks: HTTP 200 for all primary routes, <title> present,
# no JavaScript errors in headless browser, Lighthouse score ≥ 95
```

Manual verification (before marking deploy complete):

- [ ] Homepage loads in < 2 s on mobile throttling
- [ ] One Explainer renders with correct HTML in source
- [ ] Newsroom feed loads stories
- [ ] Search returns results
- [ ] Library requires no login (client-only)
- [ ] `/rss.xml` returns valid XML

### 14.16 Post-release field monitoring

After launch:

- Monitor `web-vitals` RUM endpoint for INP regressions (alert if INP p75 > 200 ms)
- Monitor `web-vitals` RUM for LCP regressions (alert if LCP p75 > 2.5 s)
- Monitor Context Bridge analytics (§5.4) for low click rates on automatic bridges
- Run `scripts/check-link-health.js` daily (§5.7); review weekly
- Run full Lighthouse CI suite weekly on production URL
- Review axe automated scan monthly on production

---

## Approval Gates

### Gate 1 — Phase 0 Audit Approval

Required before any component is modified.

- [ ] `docs/audit-baseline/scores.md` committed with Lighthouse medians per route
- [ ] `docs/audit-baseline/axe/` committed with violation counts per route
- [ ] `docs/audit-baseline/bundle.html` committed with bundle composition
- [ ] `docs/audit-baseline/screenshots/` committed with baseline screenshots
- [ ] `docs/audit-baseline/route-manifest.md` committed
- [ ] localStorage inventory documented
- [ ] `/rss.xml` and `/atom.xml` validated as well-formed XML (or fixed)
- [ ] SEO/rendering model documented (which routes return content vs. empty shell)

**Gate 1 is approved when:** all items above are committed and reviewed.

---

### Gate 2 — Architecture PoC Approval

Required before SSR migration (Phase 11) begins.

- [ ] PoC branch exists: `spike/ssr-poc`
- [ ] Explainer article page: full content in HTML response confirmed via `curl`
- [ ] Topic page: full content in HTML response
- [ ] Newsroom initial state: first story batch in HTML; client updates on mount
- [ ] styled-components SSR: zero hydration style warnings
- [ ] Per-route `<title>` and `<meta>` confirmed in HTML source
- [ ] Zero React hydration console errors on all PoC routes
- [ ] Production build deploys to Vercel successfully
- [ ] `docs/ARCHITECTURE.md` written with chosen framework and trade-offs

**Gate 2 is approved when:** all items above are confirmed and `docs/ARCHITECTURE.md` is reviewed.

---

### Gate 3 — Production Implementation Gate

Required before merging any Phase 2–10 component changes to the main branch.

- [ ] Gate 1 is approved
- [ ] All Phase 1 (design system) changes merged and reviewed
- [ ] All Phase 13 (accessibility fixes) merged and reviewed
- [ ] Implementation follows the dependency order in §14.1

---

### Gate 4 — Pre-release Gate

Required before promoting to production.

- [ ] All CI quality jobs pass on the release branch
- [ ] Lighthouse median ≥ 95 Performance, 100 Accessibility, 100 SEO on all primary routes
- [ ] Zero critical or serious axe violations on all primary routes
- [ ] All 6 E2E critical flows pass
- [ ] Structured data validates (Google Rich Results Test)
- [ ] Zero React hydration warnings on all SSR routes
- [ ] All legacy URL redirects return 301/308 with no chains
- [ ] No redirect chains exist
- [ ] `/rss.xml` returns valid XML with current posts
- [ ] `docs/SERVICE_WORKER_DESIGN.md` written (service worker still not enabled)
- [ ] `docs/bias-methodology.md` status: either published at `/about/source-methodology` or `BiasLabel` confirmed absent from all production views
- [ ] Phase 0 rollback procedure tested and confirmed working

---

### Gate 5 — Post-release Verification Gate

Required within 48 hours of production deploy.

- [ ] RUM data collecting: events visible in `/api/vitals` endpoint
- [ ] Field INP p75 < 200 ms (or flagged for investigation if not)
- [ ] Field LCP p75 < 2.5 s (or flagged)
- [ ] Context Bridge analytics events appearing in logs
- [ ] Link health check run on production data; no critical failures
- [ ] No JavaScript errors reported by monitoring in first 24 hours
- [ ] Deployment verification checklist (§14.15) signed off
