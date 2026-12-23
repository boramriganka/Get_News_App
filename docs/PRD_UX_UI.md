# Journal — UX/UI Implementation Guide
# Addendum to Journal 2.0 Master PRD · Final

**Status:** Approved for Phase 0. Production component changes must wait until Phase 0 audit and architecture PoC are reviewed.

**Authoritative vision:** Journal 2.0 Master PRD (Mriganka Bora)
**Visual inspiration:** Rest of World, Increment Magazine, The Atlantic, The Pudding

---

## Final Corrections Applied

| # | Correction | Where addressed |
|---|---|---|
| 1 | Complete document, no truncation | All phases present |
| 2 | Context Bridge scoring refined — 4 separate signals, precision over recall, calibrated threshold | §5.3 |
| 3 | ContextFeedback stored separately, not mutated on shared link | §5.3 |
| 4 | localStorage data-URI removed; proxy/CDN + initials fallback | §4.5 |
| 5 | Four-font system reassessed; Inter conditional on visual testing; licence check | §1.8 |
| 6 | Explanation-level URL behaviour fully specified | §6.1 |
| 7 | Blanket React.lazy() for primary routes removed; framework handles splitting | §11.3 |
| 8 | Redirect requirement is architecture-neutral 301/308 server redirect | §10.4 |
| 9 | "revalidate" terminology removed; freshness defined behaviourally | §10.2 |
| 10 | Search shortcut ignores editable elements, modifier keys, IME | §2.6 |
| 11 | Email spec added: double opt-in, consent, unsubscribe, provider, frequency, privacy | §9.6 |
| 12 | Blog essays: compact byline at top, one expanded author block at end | §7.2 |
| 13 | Interactive demos: visible static explanation for all readers | §6.2 |
| 14 | Sensitive stories: consistent action locations, only decoration restrained | §5.2 |
| 15 | Explainer ending: required capability set, not rigid sequence | §6.3 |
| 16 | Context Bridge editorial tooling specified | §5.4 |
| 17 | Content freshness metadata and link-health process added | §5.5 |
| 18 | Context Bridge analytics added | §5.3 |
| 19 | CI budgets, rollback, release gates, final verification complete | §13, §14 |

---

## Phase 0 — Pre-implementation Audit

Complete all items before touching any component. Commit results to `docs/audit-baseline/`.

### 0.1 Build and route manifest

```bash
npm run build
# List all routes, entry chunks, and sizes
npx react-router-cli routes > docs/audit-baseline/route-manifest.txt 2>/dev/null \
  || node -e "const routes=require('./src/routes'); console.log(JSON.stringify(routes,null,2))" \
       > docs/audit-baseline/route-manifest.txt
```

### 0.2 Lighthouse — all representative routes, median of three runs

Routes to test: `/`, `/explained/[slug]`, `/news`, `/news/article/[id]`, `/blog`, `/blog/[slug]`, `/topic/[id]`, `/news/search`

```bash
# Run three times per route, record median. Example for home:
for i in 1 2 3; do
  npx lighthouse http://localhost:5000/ \
    --output json --output-path docs/audit-baseline/home-run-$i.json \
    --preset=desktop
done
# Also run default (mobile) preset
# Compute median in docs/audit-baseline/scores.md
```

Store all JSON reports. Summarise median scores by route in `docs/audit-baseline/scores.md`.

### 0.3 Accessibility baseline

```bash
for ROUTE in / /explained/[slug] /news /blog/[slug]; do
  npx axe-cli "http://localhost:5000$ROUTE" \
    --save "docs/audit-baseline/axe-$(echo $ROUTE | tr / -).json"
done
```

Count critical and serious violations per route. Record in `docs/audit-baseline/scores.md`.

### 0.4 Lab performance vs. field Core Web Vitals — separate measurement

**Lab (Lighthouse):** Records LCP, TBT, CLS, FCP per route under controlled conditions. Useful for catching regressions per deploy. Use median of three runs; store results in CI.

**Field (real users):** Lighthouse cannot measure real INP. Add `web-vitals` and report to a self-hosted, privacy-respecting endpoint — no third-party tracking pixels or analytics providers:

```js
// src/utils/reportWebVitals.js
import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals';

const endpoint = '/api/vitals';  // self-hosted only
const report = metric => {
  // No user identifiers — metric name, value, and an anonymous session ID only
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    delta: metric.delta,
    rating: metric.rating,
  });
  navigator.sendBeacon?.(endpoint, body) ?? fetch(endpoint, { body, method: 'POST', keepalive: true });
};
onCLS(report); onINP(report); onLCP(report); onFCP(report); onTTFB(report);
```

Check Google CrUX data (no PII) as a secondary cross-reference. Do not conflate lab scores with field data in reports.

### 0.5 Additional baseline captures

```bash
# Bundle composition
npx source-map-explorer 'build/static/js/*.js' --html docs/audit-baseline/bundle.html

# Screenshot at 375, 768, 1280px — light and dark — using Playwright or DevTools
# Store in docs/audit-baseline/screenshots/
```

### 0.6 Data migration inventory

List every `localStorage` key in current use. For each: document key name, data schema, version, and migration path if schema must change during implementation:

| Key | Schema version | Risk |
|---|---|---|
| `readQueue` | 1 | Moderate — card shape may change |
| `readingHistory` | 1 | Low |
| `notes` | 1 | High — article ID format must be stable |
| `highlights` | 1 | High |
| `userPrefs` | 1 | Low |
| `muteFilters` | 1 | Low |
| `theme` | 1 | None |
| `followedTopics` | new | New slice — no migration |
| `followedPublications` | new | New slice |
| `followedStories` | new | New slice |
| `contextFeedback` | new | New record |

### 0.7 SEO and rendering model

Confirm current model: CRA SPA produces no initial HTML content. Document which routes return meaningful content vs. empty shells. This drives the SSR priority list in Phase 10.

### 0.8 RSS feed verification

Verify `/rss.xml` (and `/atom.xml`) are live, valid, and include all current blog posts. Fix any validation errors before Phase 9 (retention) begins.

---

## Phase 1 — Design System Foundation

### 1.1 Semantic colour tokens (`/src/components/Themes.js`)

Map Journal 2.0's semantic roles onto existing primitives and add new tokens:

```js
const lightTheme = {
  // Existing primitives — keep unchanged
  body:           '#f3efe7',
  surface:        '#ece7dc',
  text:           '#16140f',
  textSecondary:  '#6c665a',
  accent:         '#a8331f',
  border:         '#d8d2c4',

  // Semantic additions
  paper:          '#f3efe7',
  paperSoft:      '#f8f5f0',
  surfaceRaised:  '#ece7dc',
  ink:            '#16140f',
  textMuted:      '#6c665a',    // verify 4.5:1 contrast in Phase 12
  textFaint:      '#9c9284',
  textInverse:    '#f1ece2',
  accentHover:    '#8b2918',
  borderStrong:   '#c0b9ae',
  // Header always fully opaque — set as background-color, never opacity
  headerBg:       '#f3efe7',
  focus:          '#a8331f',
  success:        '#3a6e44',
  warning:        '#8a6214',
  danger:         '#b53d2a',
};

const darkTheme = {
  body:           '#100f0d',
  surface:        '#191713',
  text:           '#f1ece2',
  textSecondary:  '#928b7d',
  accent:         '#e2674a',
  border:         '#2a2722',

  paper:          '#100f0d',
  paperSoft:      '#141210',
  surfaceRaised:  '#1e1b17',
  ink:            '#f1ece2',
  textMuted:      '#928b7d',
  textFaint:      '#5a5248',
  textInverse:    '#16140f',
  accentHover:    '#e87a60',
  borderStrong:   '#3a3530',
  headerBg:       '#100f0d',
  focus:          '#e2674a',
  success:        '#4a8f59',
  warning:        '#c09230',
  danger:         '#d45840',
};
```

### 1.2 Motion tokens (`globalstyles.js`)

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

### 1.3 Spacing scale

```css
:root {
  --sp-1: 4px;  --sp-2: 8px;   --sp-3: 12px;
  --sp-4: 16px; --sp-5: 24px;  --sp-6: 32px;
  --sp-7: 48px; --sp-8: 64px;  --sp-9: 96px;
}
```

### 1.4 Centralised breakpoints (`/src/tokens/breakpoints.js`)

```js
export const bp = { sm: '480px', md: '768px', lg: '1024px', xl: '1280px', xxl: '1440px' };
export const mq = {
  sm:  `@media (min-width: ${bp.sm})`,
  md:  `@media (min-width: ${bp.md})`,
  lg:  `@media (min-width: ${bp.lg})`,
  xl:  `@media (min-width: ${bp.xl})`,
  xxl: `@media (min-width: ${bp.xxl})`,
};
```

Replace all hardcoded media query strings by importing from this file.

### 1.5 Fluid typography scale (`globalstyles.js`)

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
  font-family: var(--font-read);   /* Newsreader */
  font-size:   clamp(1.05rem, 1.0rem + 0.5vw, 1.20rem);  /* ≈18–20px per J2.0 §9 */
  line-height: 1.75;
  max-width:   68ch;
}
```

JetBrains Mono is used only for short inline labels: source name, date, read time, category tag. No full sentences, no search input, no metadata blocks.

### 1.6 System dark mode detection (`/src/components/useDarkMode.js`)

```js
const getInitialDark = () => {
  const stored = localStorage.getItem('theme');
  if (stored) return stored === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};
```

Add a `matchMedia` listener that updates state only when the user has not stored a manual preference.

### 1.7 Accessibility globals (`globalstyles.js`)

```css
.skip-link {
  position: fixed; top: -200%; left: var(--sp-4); z-index: 9999;
  background: ${theme.paper}; color: ${theme.ink};
  padding: var(--sp-2) var(--sp-4);
  border: 1px solid ${theme.border};
  font-family: var(--font-sans); font-size: var(--text-sm);
  &:focus-visible { top: var(--sp-4); }
}

:focus-visible {
  outline: 2px solid ${theme.focus};
  outline-offset: 2px;
  border-radius: 2px;
}

:focus:not(:focus-visible) { outline: none; }
```

Add `<a class="skip-link" href="#main-content">Skip to content</a>` as first child in `App.js`. Add `id="main-content"` to the `<main>` wrapper.

### 1.8 Font system

**Assessment before implementation:** Run the existing design without Inter for one sprint. If visual quality is materially worse than with a neutral sans-serif (test on buttons, filters, search), add Inter. If the system UI stack is adequate, omit Inter to save a network request and reduce licence complexity.

System UI stack (use as default and fallback):
```
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
```

If Inter is added after testing: self-host only. Confirm the SIL Open Font Licence permits this use case.

**Self-hosting all confirmed fonts:**

Required weights and subsets:
- Fraunces: variable font (400–700), latin subset, woff2 only
- Newsreader: 400, 400-italic, latin subset, woff2 only
- JetBrains Mono: 400, latin subset, woff2 only

```css
/* In globalstyles.js — font-display must be inside @font-face, not global */
@font-face {
  font-family: 'Fraunces';
  src: url('/fonts/fraunces-variable.woff2') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Newsreader';
  src: url('/fonts/newsreader-400.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Newsreader';
  src: url('/fonts/newsreader-400-italic.woff2') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}

@font-face {
  font-family: 'JetBrains Mono';
  src: url('/fonts/jetbrains-mono-400.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

Preload only the fonts needed above the fold — maximum two `<link rel="preload">` tags:

```html
<!-- public/index.html -->
<link rel="preload" as="font" type="font/woff2"
      href="/fonts/fraunces-variable.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2"
      href="/fonts/newsreader-400.woff2" crossorigin>
```

Fallbacks: Fraunces → `Georgia, "Times New Roman", serif`. Newsreader → `Georgia, serif`. JetBrains Mono → `ui-monospace, "Cascadia Code", Menlo, monospace`.

---

## Phase 2 — Global Navigation (`/src/components/Header.js`)

### 2.1 Header background — always fully opaque

The header must never use `opacity` or semi-transparent background. Use `headerBg` as `background-color`:

```js
const StyledHeader = styled.header`
  background-color: ${({ theme }) => theme.headerBg};
  border-bottom: 1px solid transparent;
  transition: border-color var(--dur-fast) var(--ease-out);
  &.scrolled { border-bottom-color: ${({ theme }) => theme.border}; }
`;
```

Text and controls are children of the header; they are never affected by an opacity value on the parent.

### 2.2 Scroll hysteresis

```js
// Prevent accidental hide/show from minor scroll jitter
const HIDE_AFTER_PX      = 200;   // minimum scroll depth before hiding is allowed
const HIDE_DELTA_PX      = 80;    // must scroll down ≥80px from last direction change
const SHOW_DELTA_PX      = 1;     // any upward scroll shows immediately

let lastY = 0;
let deltaAccum = 0;

function onScroll() {
  const y = window.scrollY;
  const delta = y - lastY;
  lastY = y;

  if (menuOpen || searchOpen || headerHasFocus) return;  // exceptions below
  if (y < HIDE_AFTER_PX) { show(); deltaAccum = 0; return; }

  if (delta > 0) {
    deltaAccum += delta;
    if (deltaAccum >= HIDE_DELTA_PX) hide();
  } else {
    deltaAccum = 0;
    show();
  }
}
```

**Exceptions — never hide header when:**
- Fullscreen menu is open (`menuOpen`)
- Search overlay is open (`searchOpen`)
- Any element inside the header has focus (`headerHasFocus`, tracked via focusin/focusout)

### 2.3 Desktop header

```
JOURNAL.    Explainers    Newsroom    Blog    About         Search   Library
```

- `height: 64px`; `position: sticky; top: 0; z-index: 400`
- Active nav item: `border-bottom: 2px solid ${theme.ink}` — not colour alone (WCAG selected-state requirement)
- Theme toggle: fullscreen menu only

### 2.4 Mobile header (`< 768px`)

```
JOURNAL.                                        Search   Menu
```

- `height: 68px`; touch targets `min-width: 44px; min-height: 44px`

### 2.5 Product switcher

Shown on: `/`, `/explainers`, `/news` — not on article pages.

- `font-family: var(--font-mono)`, `font-size: var(--text-xs)`, uppercase, `letter-spacing: 0.10em`
- Active: underline plus slightly increased weight — not colour alone
- Same hide/show behaviour as header

### 2.6 Reading progress bar

```css
.reading-progress {
  position: fixed; top: 0; left: 0; height: 2px;
  background: ${theme.accent}; z-index: 500;
  /* Width set by JS inline style — no CSS transition */
}
```

Show on: `ExplainerPage`, `BlogPost`. Not on feed pages.

### 2.7 Search

**Keyboard shortcut:** `/` opens search. Ignore when:
- `document.activeElement` is any editable element (`INPUT`, `TEXTAREA`, `SELECT`, `[contenteditable]`)
- A modifier key is held (`event.ctrlKey`, `event.metaKey`, `event.altKey`, `event.shiftKey`)
- The browser is composing via IME (`event.isComposing === true`)

**Accessibility:** Use native list and links — do not use `role="listbox"` to wrap interactive links:

```html
<div role="dialog" aria-modal="true" aria-label="Search Journal">
  <input
    type="search"
    aria-label="Search Journal"
    aria-controls="search-results"
    aria-expanded="true"
    style="font-family: var(--font-sans)"
  />
  <ul id="search-results" role="list">
    <li role="listitem"><a href="/explained/[slug]">[result]</a></li>
    <!-- ... -->
  </ul>
</div>
```

- `Esc` closes; focus returns to trigger
- Focus trapped within dialog while open
- Recent searches shown when input is empty (max 5, localStorage)
- Input uses interface sans-serif, not monospace

---

## Phase 3 — Homepage

### 3.1 Viewport requirements

- **First viewport:** brand proposition and primary CTAs must be visible without scrolling
- **By the second viewport:** meaningful editorial content must have begun
- No requirement on how many scrolls the full page takes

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
- **One restrained typographic motion on load** — words rise once (`opacity: 0→1`, `translateY: 10px→0`, `var(--dur-slow)`, 60ms stagger). Never repeats. Disabled by `prefers-reduced-motion`.
- Buttons: rectangular. Primary: filled ink. Secondary: outlined.

### 3.3 Explanation-level demonstration

Show **one to two sentences** per level — not paragraphs. Use `<fieldset>`/`<legend>`/`<input type="radio">`:

```html
<fieldset>
  <legend>Explanation level</legend>
  <label><input type="radio" name="demo-level" value="simple" checked> Simple</label>
  <label><input type="radio" name="demo-level" value="technical"> Technical</label>
  <label><input type="radio" name="demo-level" value="interview"> Interview Prep</label>
</fieldset>
<p class="level-hint"><!-- One sentence describing the selected level --></p>
<div class="demo-content" aria-live="polite">
  <!-- One to two sentences of example content -->
</div>
```

Content crossfades on change (`var(--dur-fast)`). No "ELI5" label.

### 3.4 Today in Technology

Intentional editorial hierarchy:
- Lead: large, Fraunces `var(--text-2xl)`, image, 2-line description
- Two secondary: Fraunces `var(--text-xl)`, small image, 1-line description
- Three to five compact: Inter `var(--text-base)`, no image, headline + publication + time

Not a bento grid — not an arbitrary visual mosaic.

### 3.5 Browse topics

```
Artificial Intelligence    Ideas powering the AI shift    47 articles    →
Web Platform               How browsers and APIs work     32 articles    →
```

Full-width `<a>` rows. `border-top: 1px solid ${theme.border}`, `padding: var(--sp-4) 0`. Arrow `→` translates `4px` right on hover/focus. These are navigation links, not buttons.

### 3.6 Remaining sections

Learning paths: `<a>` links. Latest blog essay: labelled "Essay". Newsletter/RSS: inline, non-modal.

---

## Phase 4 — Newsroom

### 4.1 Category navigation

Route links — `<a>` elements inside `<nav>`, not buttons or ARIA tabs:

```html
<nav aria-label="Newsroom categories">
  <a href="/news" aria-current="page">Recommended</a>
  <a href="/news/top">Top Stories</a>
  <a href="/news/tech">Technology</a>
  <a href="/news/business">Business</a>
  <a href="/news/science">Science</a>
</nav>
```

Active: `border-bottom: 2px solid ${theme.ink}` — not colour alone.

### 4.2 Filter controls

In-page state changes — `<button>` elements:

```html
<button type="button" aria-pressed="true">Newest</button>
<button type="button" aria-haspopup="dialog">All publications</button>
<button type="button" aria-haspopup="dialog">Any length</button>
<button type="button" aria-haspopup="dialog">More filters</button>
```

Advanced filter: bottom sheet (mobile) or popover (desktop). Font: `var(--font-sans)`.

### 4.3 Story card image alt text

- Image is decorative / redundant to adjacent headline: `alt=""`
- Image adds meaningful information not in text: write a descriptive `alt`
- Never copy the article title into `alt`
- Never omit the `alt` attribute

### 4.4 Story card — publication icons

Do not fetch favicons from third-party domains on every card render.

Implement one of:
- **Self-hosted curated assets:** download icons at build time → `/public/icons/sources/theverge.webp`. Preferred.
- **First-party proxy/CDN:** `/api/icon?domain=theverge.com` — server fetches, resizes, caches. Serve from CDN edge.

**Do not** use localStorage data-URI caching for icons.

Fallback when no icon is available: render a 16×16 circle with the publication's initials in `var(--font-mono)`, `var(--text-xs)`, using a consistent hash-to-colour mapping within the ink/muted family.

### 4.5 Story card spec

```
[Icon 16px] The Verge  ·  2h  ·  4 min
Headline in Fraunces var(--text-xl), line-height 1.15
Description in var(--font-sans) var(--text-sm), color: textMuted
[☆ Save]   [··· More]
```

- Monospace used only for source, time, and read time — not for descriptions or full sentences
- Headline width: fluid, container-determined — no fixed character count
- Save: always visible; `aria-pressed` state; quiet visual style; no hover-only reveal
- Save animation on toggle: icon scales `1→1.2→1` (`var(--dur-fast)`, `--ease-spring`); toast confirms

### 4.6 Load more

Explicit user action — not automatic infinite scroll:

```html
<button type="button">Load more stories</button>
```

URL updates with offset landmark. Footer always reachable. "You're caught up" only when feed is genuinely exhausted.

### 4.7 Rendering strategy

- Server-render: `/news` landing, `/news/category/[id]`, `/news/publication/[id]`, substantial Related Coverage pages
- Initial feed state: server renders first batch; client refreshes on mount
- `noindex, follow`: personal feed permutations (sort/filter combinations), thin external preview pages

---

## Phase 5 — Context Bridge

### 5.1 Data model (`/src/data/contextBridges.js`)

```js
// One bridge record
{
  id: 'bridge-001',
  relationshipType: 'explains-background',
  // Other types: 'is-developed-by', 'directly-related', 'applies-concept'

  scoring: {
    semanticRelevance:   0.82,   // cosine sim or similar on article text
    conceptualCoverage:  0.75,   // does explainer cover key concepts in the news story?
    topicEntityOverlap:  0.91,   // named entities and topic tags in common
    freshness:           0.88,   // news story recency relative to explainer update date
    // Do NOT include publication recency as a relevance signal —
    // how recently an article was published has no bearing on conceptual relevance
    compositeScore:      0.84,   // weighted combination; weights TBD from calibration
  },

  threshold: 0.70,               // INITIAL HYPOTHESIS ONLY — see §5.2 for calibration
  editorialOverride: false,      // true = human-curated, always show regardless of score
  hidden: false,                 // editorial hide flag

  newsStory: {
    id:           'story-abc',
    headline:     'New benchmark exposes weaknesses in AI coding agents',
    source:       'The Verge',
    url:          'https://...',
    publishedAt:  '2026-06-20T09:00:00Z',
    contentHash:  'sha256:...',  // for link-health checking
    lastVerified: '2026-06-20T10:00:00Z',
  },

  explainer: {
    slug:         'why-coding-agents-struggle',
    headline:     'Why coding agents struggle with real deployment workflows',
    topic:        'AI',
    readMinutes:  8,
    updatedAt:    '2026-05-15T00:00:00Z',
  },

  analytics: {
    impressions:      0,
    clicks:           0,
    explainerClicks:  0,
    newsClicks:       0,
    isEditorial:      false,   // distinguishes editorial vs. automatic in dashboards
  },

  // User feedback is stored separately — see §5.3
}
```

**Bidirectional use:**
- News → Explainer: surface Context Bridge on External Story Preview pages and Related Coverage
- Explainer → News: surface at end of Explainer ("Relevant current stories") and in "Since your last visit" for saved explainers

### 5.2 Scoring calibration

The 0.70 threshold is an initial hypothesis only. Before launch:

1. Create an editorially labelled evaluation set: 50+ pairs marked Good / Bad / Irrelevant
2. Run scoring pipeline against the set; measure precision and recall at several thresholds
3. Optimise for precision (minimize false positives — an irrelevant bridge is worse than no bridge)
4. Set the production threshold based on the precision–recall curve, not on the initial 0.70
5. Re-calibrate every quarter or after significant content volume changes

Scoring components:
- `semanticRelevance`: text embedding cosine similarity between news story and explainer
- `conceptualCoverage`: fraction of key concepts in news covered by explainer
- `topicEntityOverlap`: shared named entities and taxonomy tags
- `freshness`: penalise matches where the explainer is more than 12 months older than the news story without an update; do not use publication recency as a relevance signal

### 5.3 User feedback and analytics

User feedback is stored separately, never mutating the shared bridge record:

```js
// /src/store/contextFeedbackSlice.js
{
  dismissedBridgeIds: ['bridge-001', 'bridge-007'],
  // Session-scoped: hide for current session; cleared on next visit
}

// /api/context-feedback (server-side, optional)
POST { bridgeId: 'bridge-001', action: 'not-relevant', sessionId: '[anonymous]' }
```

UI:

```html
<button type="button" class="bridge-feedback"
        aria-label="Report this connection as not relevant">
  Not relevant?
</button>
```

On click: hide bridge for session; send anonymous report to server if endpoint available.

**Analytics:** Log impressions, clicks (news vs. explainer side), and feedback separately per bridge. Dashboards must distinguish `isEditorial: true` from automatic matches to evaluate automatic accuracy independently.

### 5.4 Editorial tooling (`/src/admin/ContextBridgeEditor` or CMS integration)

Before automated matching is relied upon, provide editorial tools to:
- Create new bridge relationships (select news story + explainer + type)
- Review automatically generated bridges (approve / reject / adjust score)
- Override confidence score and set `editorialOverride: true`
- Prioritise bridges (which shows first when multiple matches exist)
- Hide or remove bridges (`hidden: true`)
- View analytics per bridge (impressions, click rate, feedback rate)

### 5.5 Content freshness and link health

Each bridge record stores `contentHash` and `lastVerified`. A scheduled process (GitHub Action or cron):

```bash
# Run daily — check external URLs in bridge records are still accessible
node scripts/check-link-health.js
```

For news stories in bridges:
- If URL returns 4xx/5xx: mark `newsStory.unavailable: true`; hide bridge from UI
- If URL redirects permanently: update `newsStory.url` to new destination
- Log results to `docs/link-health/YYYY-MM-DD.json`

For explainers:
- If content has not been updated in > 12 months: flag for editorial review

### 5.6 Context Bridge visual

```
┌─────────────────────────────────────────────────────┐
│  WHAT IS HAPPENING                                  │
│  ──────────────────────                             │
│  New benchmark exposes weaknesses in AI agents      │
│  The Verge · 3 min read                             │
│                                                     │
│        │  (thin vertical rule)                      │
│                                                     │
│  UNDERSTAND IT                                      │
│  ──────────────────────                             │
│  Why coding agents struggle with deployment         │
│  Journal Explainer · 8 min read                     │
│                                                     │
│                              [Not relevant?]        │
└─────────────────────────────────────────────────────┘
```

Vertical rule connector animation: fires on **hover, focus, and touch** (not hover only):
```css
.bridge-connector { height: 0; transition: height var(--dur-base) var(--ease-out); }
.bridge:hover .bridge-connector,
.bridge:focus-within .bridge-connector { height: 100%; }
```

Section labels: `var(--font-mono)`, `var(--text-xs)`, uppercase.
Hidden when no match with `compositeScore >= calibrated-threshold` and no editorial override.

---

## Phase 6 — Article Detail / External Story Preview

### 6.1 Reading layout

```
Breadcrumb: Newsroom > Technology
─────────────────────────────────────────────────────────
FROM THE VERGE   [if external story]
Headline — Fraunces var(--text-3xl), fluid width
Description — Newsreader italic, var(--text-lg)
Author · Date · 4 min read
[☆ Save]  [+ Read Later]  [↑ Share]
─────────────────────────────────────────────────────────
Body — Newsreader, 68ch max, 1.75 line-height
```

- Headline: fluid width set by container — no fixed `max-width: 22ch` character cap
- Action row: always visible above body; not a fixed bottom toolbar
- Reading progress bar: 2px fixed top, JS-driven, no CSS transition

### 6.2 External story preview (J2.0 §12)

Structure:

1. `← Back to Newsroom`
2. `FROM [PUBLICATION NAME]` — mono, `var(--text-xs)`, uppercase
3. Original headline — Fraunces `var(--text-3xl)`
4. Original description + original author + date
5. Save / Read Later / Share — **always visible, consistent position regardless of story type**
6. Image with caption and attribution (if available)
7. Summary (§6.3)
8. Story preview — complete sentence; explains the full article is at source
9. `Read the complete article at [Publication] ↗` — prominent primary CTA
10. Other publications covering this story
11. Related Journal Explainer (Context Bridge — only if score ≥ calibrated threshold or editorial)
12. `← Back to Newsroom`

**Sensitive stories** (death, disasters, crime, health emergencies): use restrained presentation — remove decorative animations and accent-colour highlights. Keep action controls (Save, Share) in the same position as standard stories. Do not hide or move controls; only restrain decoration.

### 6.3 Summary disclosure

Distinguish three separate times. Do not use "Last checked" without a defined meaning:

```
Summary generated from source content

Source fetched:    20 Jun 2026, 09:42 UTC
Summary created:   20 Jun 2026, 09:43 UTC
[Reviewed by editorial: 20 Jun 2026]   ← show only when true

[Report a problem with this summary]
```

If no editorial review has occurred, omit the review line entirely. Never show a "last checked" timestamp unless "checked" has a documented, specific meaning.

### 6.4 Text Highlight-to-Note

Defer implementation until the current `HighlightTooltip.js` is tested and confirmed to pass:
- Touch selection on mobile
- Keyboard selection
- Content re-render stability (existing highlights survive React updates)

If tests pass: rectangular container, `border: 1px solid ${theme.border}`, actions Quote/Highlight/Copy, entry `translateY: -4px→0, opacity: 0→1, var(--dur-fast)`.

---

## Phase 7 — Explainers

### 7.1 Explanation-level selector

Use `<fieldset>`/`<legend>`/`<input type="radio">` everywhere the selector appears:

```html
<fieldset>
  <legend class="visually-hidden">Explanation level</legend>
  <label>
    <input type="radio" name="level" value="simple" checked>
    Simple
  </label>
  <label>
    <input type="radio" name="level" value="technical">
    Technical
  </label>
  <label>
    <input type="radio" name="level" value="interview">
    Interview Prep
  </label>
</fieldset>
<p class="level-hint"><!-- One sentence about the active level --></p>
```

**URL behaviour:**
- Canonical URL always points to the base article: `/explained/[slug]`
- Level variant is a URL parameter: `/explained/[slug]?level=technical`
- Level variants are **not independently indexed** — add `<link rel="canonical" href="/explained/[slug]">` on all level variants
- Default server-rendered level is deterministic: the user's stored preference if available; otherwise `simple`
- Level switching uses `history.replaceState` (not `pushState`) so back button is not polluted
- Section anchors (`#section-id`) must be preserved across level switches where possible; if a section is absent in the new level, scroll to the top of the body

### 7.2 Interactive demonstrations

- Lazy load when within `200px` of viewport (`IntersectionObserver`)
- Fixed-size placeholder (CSS `aspect-ratio` or explicit `height`) — prevents CLS
- **Visible static explanation** for all readers: show a diagram or description above or alongside the interactive. Screen-reader and no-JS fallback must not be the only way to understand the content.
- All controls: `aria-label`, keyboard operable, touch operable, Reset button
- Does not block initial article render

### 7.3 Explainer ending

Required **capability set** — not a rigid identical sequence. Sections may be omitted or reordered when editorial flow or content relevance requires:

- Key takeaways (include on every explainer)
- Sources and further reading (include on every explainer)
- Feedback: **Yes / Partly / Not really** — three options, not binary
- Continue learning — hide section if no closely related explainers exist
- Relevant current stories (Context Bridge) — hide if no match above calibrated threshold
- Previous / Next in topic — include on every explainer
- Author block (name, short bio, avatar) — include on every explainer
- Newsletter / RSS invitation — include on every explainer

Do not show empty sections or "nothing yet" placeholders.

---

## Phase 8 — Blog

### 8.1 Blog home

- Featured essay: full-width, Fraunces headline, description, date, read time, labelled "Essay"
- Two secondary essays: 50/50 grid
- Archive: rule-separated list rows — not card grid

No permanent kinetic marquee. Tag navigation: `<a>` links to tag pages (`/blog/tag/[tag]`).

### 8.2 Essay page

**Author byline at top:** compact — name, date, read time. One line.

**Author block at end:** expanded — avatar, name, 2-sentence bio, social links. **One instance only — do not duplicate.**

- Sticky TOC (≥1024px): active section `border-left: 2px solid ${theme.accent}; color: ${theme.accent}`
- Drop caps: only when `data-drop-cap="true"` on a specific essay
- Related essays: hidden if no relevant matches
- Previous / Next essay; newsletter/RSS invitation

---

## Phase 9 — Library and Retention

Routes: `/library/saved`, `/library/read-later`, `/library/history`, `/library/notes`

All Library routes: `noindex, nofollow`.

### 9.1 Saved

Compact rule-separated list. "New coverage since you saved this" badge where applicable.

### 9.2 Read Later

Same layout as Saved. Separate intent.

### 9.3 History

Three sections: Recently Viewed / Completed / **Continue Reading** (articles read 10–90%, with approximate position restored on re-open).

### 9.4 Notes

Indexed by article. Search within notes. Notes private — never transmitted.

### 9.5 Follow system

```js
// /src/store/followSlice.js
{
  topics:            ['ai', 'web-platform'],
  publications:      ['the-verge', 'wired'],
  developingStories: ['story-id-abc'],
}
```

Follow / Unfollow:
```html
<button type="button" aria-pressed="false">Follow</button>
<!-- aria-pressed="true" when following -->
```

**Follow Topic:** button on topic pages and next to topic labels in articles
**Follow Publication:** button on publication pages and next to source names in story cards
**Follow Developing Story:** button on Related Coverage pages

### 9.6 Since Your Last Visit

Shown on homepage (after first visit) and Library home. Show only:
- New reporting in a followed developing story
- New article in a followed topic
- New Newsroom story related to a saved Explainer (Context Bridge score ≥ threshold or editorial)
- Updated Explainer previously read

If no meaningful updates: hide section entirely — no placeholder.

### 9.7 Continue Reading

Track reading position: after 10% of article body, store `articleId` and approximate `scrollRatio`. On re-open, restore position. Clear when 90%+ is reached (mark complete).

### 9.8 Email digest and RSS

**RSS:** Verify `/rss.xml` is live and valid (Phase 0 §0.8). Ensure all blog posts are included. No changes needed if already working.

**Email subscription operational specification:**

| Requirement | Detail |
|---|---|
| Opt-in | Double opt-in: subscribe form → confirmation email → confirmed |
| Consent | Explicit; record timestamp and IP of confirmation |
| Frequency | Weekly digest (default); optional daily brief; user-controlled |
| Unsubscribe | One-click in every email; honour within 10 days |
| Provider | Self-hosted (e.g. Listmonk) or privacy-respecting (e.g. Buttondown); not platforms that profile subscribers |
| Delivery failures | Hard bounce → remove; soft bounce × 3 → pause |
| Privacy | No tracking pixels; plain-text alternative; no subscriber list sale |

**Do not** automatically subscribe users. No first-visit modal.

---

## Phase 10 — SEO and Rendering Architecture

### 10.1 Architecture proof of concept — React Router v7 Framework Mode (candidate)

Treat this as a candidate. Build a PoC before committing to migration. The PoC must prove:

1. SSR of an Explainer article page: full content in HTML response
2. SSR of a topic page
3. Server-rendered initial Newsroom feed: first batch in HTML, client refreshes on mount
4. styled-components SSR: `ServerStyleSheet` with no hydration style mismatch
5. Per-route `<title>`, `<meta name="description">`, `<link rel="canonical">` in `<head>`
6. React hydration: zero hydration warnings in browser console
7. Production build deployable to current host (Vercel) without custom server

If any of these PoC steps fail, evaluate alternatives (Vite + vite-plugin-ssr, Gatsby, Next.js) before migration. Document the outcome in `docs/ARCHITECTURE.md`.

### 10.2 Content freshness (architecture-neutral)

Before the architecture is decided, define freshness requirements by content type:

| Content | Required freshness | Strategy |
|---|---|---|
| Explainers | Revalidate on build + manual trigger | SSG with on-demand ISR or rebuild |
| Blog essays | Revalidate on build | SSG |
| News feed | New content within 5 minutes | Client refresh on mount; server initial state |
| Topic pages | Hourly is sufficient | SSG with scheduled rebuild or short-lived cache |
| Related Coverage | Per story update | Client-refresh or short cache |

Do not use framework-specific "revalidate" terminology until the architecture is selected. Implement freshness using the selected framework's mechanisms.

### 10.3 Routes by render strategy

| Route | Strategy | Robots |
|---|---|---|
| `/` | SSR or SSG | index, follow |
| `/explained/[slug]` | SSG + rebuild on update | index, follow |
| `/topic/[id]` | SSR or SSG | index, follow |
| `/blog/[slug]` | SSG | index, follow |
| `/news` | SSR initial + client refresh | index, follow |
| `/news/category/[id]` | SSR | index, follow |
| `/news/publication/[id]` | SSR | index, follow |
| `/news/article/[id]` (thin external) | client | noindex, follow |
| `/search` | client | noindex, follow |
| `/library/*` | client | noindex, nofollow |
| `/studio/*` | client | noindex, nofollow |

### 10.4 URL stability and redirects

Maintain all existing URLs. For any changed route, add a permanent server-level redirect — **not a client-side `<Redirect>` component** — returning `301` or `308` status:

- On Vercel: configure in `vercel.json` `redirects` array
- On Netlify: configure in `netlify.toml` `[[redirects]]`
- Test every legacy URL after migration; confirm 301/308 (not 200 or 404)
- Prevent redirect chains: A→B→C should become A→C

### 10.5 Structured data (for server-rendered pages)

Each Explainer and Blog article:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "...",
  "author": { "@type": "Person", "name": "Mriganka Bora" },
  "datePublished": "2026-01-10",
  "dateModified": "2026-06-15",
  "image": "https://journalofficial.com/og/[slug].jpg",
  "publisher": { "@type": "Organization", "name": "Journal" }
}
</script>
```

Also add: `BreadcrumbList` on all article pages; `WebSite` with `SearchAction` on homepage.

---

## Phase 11 — Performance

### 11.1 Targets

| Metric | Target | Measurement |
|---|---|---|
| Lighthouse Performance (mobile, lab median) | 95+ | 3 runs per representative route |
| Lighthouse Accessibility | 100 | Per representative route |
| Lighthouse SEO | 100 | Per indexable route |
| LCP (lab) | < 2.0s | Lighthouse |
| TBT (lab) | < 150ms | Lighthouse |
| CLS (lab) | < 0.05 | Lighthouse |
| INP (field) | < 150ms | web-vitals RUM |

### 11.2 Image transformation pipeline

At build time or via a serverless function, generate optimised variants for each article image:

```
/img/[slug]-400.avif   400w
/img/[slug]-800.avif   800w
/img/[slug]-1200.avif  1200w
/img/[slug]-400.webp   400w
/img/[slug]-800.webp   800w
/img/[slug]-1200.webp  1200w
/img/[slug]-800.jpg    fallback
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
  <img src="/img/slug-800.jpg"
       alt=""
       width="800" height="450"
       loading="lazy">
</picture>
```

- **True LCP image only** (measured per route with Lighthouse): `loading="eager"` + `fetchpriority="high"`. All other images: `loading="lazy"`.
- All images must have explicit `width` and `height` to prevent CLS.
- `alt` policy: see §4.3.

### 11.3 JavaScript code splitting

**Do not** apply `React.lazy()` blanket to all primary route components — the selected SSR framework manages route-level splitting.

Apply `React.lazy()` only to:
- Heavy interactive components in Explainers (15 demo components — already lazy, keep)
- Advanced tools loaded below the fold
- Filter/popover components not needed on initial paint

### 11.4 Service worker — do not enable yet

Create `docs/SERVICE_WORKER_DESIGN.md` covering:
- Cache versioning and invalidation
- Eviction policy and storage quota handling
- Update behaviour and user notification
- News feed freshness (must not serve stale feed data)
- Offline degradation paths (which pages work offline)
- Private data isolation (Library, Notes, History must never share cache storage)
- Cross-origin content handling

Enable the service worker only after this document is written and reviewed.

---

## Phase 12 — Accessibility Audit and Fixes

### 12.1 Specific violations to fix

| Component | Violation | Fix |
|---|---|---|
| `Header.js` | Mobile menu toggle missing `aria-expanded` | Add `aria-expanded={isOpen}` |
| `NewsLayout.js` | Active category link no `aria-current` | Add `aria-current="page"` |
| `ArticleCard.js` | Image alt policy inconsistent | Apply §4.3 policy to all variants |
| `EmptyState.js` | Decorative SVGs not hidden | Add `aria-hidden="true"` |
| `ToastStack.js` | Not announced | Add `role="status"`, `aria-live="polite"` |
| `BiasLabel.jsx` | Colour-only indicator, no methodology | Remove from cards until methodology published |
| All icon-only `<IconButton>` | No accessible label | Add `aria-label` |
| `ArticleDetail.js` | No article landmark | Wrap in `<article>` |
| Search overlay | No dialog semantics | Add `role="dialog"`, `aria-modal`, focus trap |

### 12.2 Bias labels (J2.0 §13)

Remove `BiasLabel.jsx` from all card displays. Do not re-enable until `/about/source-methodology` page is live covering all J2.0 §13 requirements.

### 12.3 Colour contrast

Known risk areas (minimum 4.5:1 for normal text, 3:1 for large text):
- `textMuted` (`#6c665a`) on `paper` (`#f3efe7`) — verify
- Accent labels on light surfaces
- Compact story meta text in dark mode

### 12.4 Keyboard navigation

- All popovers: `Enter`/`Space` open, `Esc` close, `↑↓` navigate options
- Search overlay: `Tab` moves through results; `Esc` closes; focus returns to trigger
- `/` shortcut: opens search (conditions in §2.7)

---

## Phase 13 — CI Quality Gates

### 13.1 CI workflow additions (`.github/workflows/quality.yml`)

```yaml
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install and build
        run: npm ci && npm run build

      - name: Serve production build
        run: npx serve -s build -l 5000 &
        # Wait for server
        run: npx wait-on http://localhost:5000

      - name: Lighthouse CI (3 runs, all routes)
        uses: treosh/lighthouse-ci-action@v10
        with:
          urls: |
            http://localhost:5000/
            http://localhost:5000/explained/test-explainer
            http://localhost:5000/news
            http://localhost:5000/blog/test-post
          budgetPath: .lighthouse-budget.json
          numberOfRuns: 3
          uploadArtifacts: true

      - name: Accessibility (axe)
        run: |
          for ROUTE in / /explained/test-explainer /news /blog/test-post; do
            npx axe-cli "http://localhost:5000$ROUTE" \
              --exit --save "axe-report-$i.json"
          done

      - name: Metadata and structured data
        run: node scripts/validate-metadata.js
        # Fetches each indexable route; checks <title>, <meta name="description">,
        # <link rel="canonical">, JSON-LD Article schema

      - name: No-JavaScript content check
        run: node scripts/check-no-js.js
        # Fetches each SSR route with JS disabled; confirms primary content is present

      - name: Direct-route check
        run: node scripts/check-direct-routes.js
        # Requests each route URL directly (not via SPA navigation);
        # confirms 200 response with content

      - name: localStorage migration tests
        run: npm test -- --testPathPattern=migration --watchAll=false

      - name: Hydration warning check
        run: node scripts/check-hydration.js
        # Launches Puppeteer; captures console; fails on React hydration errors

      - name: Bundle budgets
        run: npx bundlesize
        # .bundlesizerc.json: per-route JS budget set from Phase 0 baseline + 10% buffer

      - name: E2E critical flows (Playwright)
        run: npx playwright test
        # Critical flows:
        # - Homepage load → identify Explainers and Newsroom within 5s
        # - Open search, type, navigate result with keyboard
        # - Save a story, confirm toast, open Library → story present
        # - Open Explainer, switch level, confirm content change and no page reload
        # - Browse Topics, follow a link, confirm correct page

      - name: Visual regression
        uses: chromaui/action@v1
        if: github.event_name == 'pull_request'
        with:
          projectToken: ${{ secrets.CHROMATIC_TOKEN }}
```

Create these supporting scripts in `scripts/`:
- `validate-metadata.js`
- `check-no-js.js`
- `check-direct-routes.js`
- `check-hydration.js`

Create `.lighthouse-budget.json` with per-route budgets derived from Phase 0 baseline. Create `.bundlesizerc.json` with per-chunk JS budgets.

### 13.2 Migration rollback plan

Before any SSR migration:

1. Tag the current working CRA build: `git tag pre-ssr-baseline`
2. Maintain the CRA build as a fallback branch: `fallback/cra-spa`
3. During migration, run both builds in staging; smoke-test all routes
4. Production rollback procedure: revert to `fallback/cra-spa` and redeploy (< 5 minutes)
5. Data migration: if `localStorage` schema changes, run migration scripts client-side on first load; test with old data from Phase 0 inventory

### 13.3 Release gates

Before promoting to production:

- [ ] All CI quality jobs pass on the release branch
- [ ] Lighthouse median ≥ 95 Performance, 100 Accessibility, 100 SEO, 100 Best Practices on all primary routes
- [ ] Zero critical or serious axe violations on all primary routes
- [ ] All E2E critical flows pass
- [ ] Structured data validates (Google Rich Results Test or equivalent)
- [ ] No hydration warnings in console on any SSR route
- [ ] Legacy URL redirects verified (301/308, no chains)
- [ ] Phase 0 rollback procedure tested and documented
- [ ] `/rss.xml` validates as well-formed XML with current content

---

## Implementation Order

**Do not begin Phase 2+ until Phase 0 audit is complete.**
**Do not begin SSR migration until architecture PoC is reviewed.**

| Step | Phase | Primary files | Estimate |
|---|---|---|---|
| 1 | 0 — Audit | `docs/audit-baseline/` | 1–2 days |
| 2 | 1 — Design system | `Themes.js`, `globalstyles.js`, `breakpoints.js` | 2 days |
| 3 | 12 — Accessibility fixes | All components in §12.1 | 2 days |
| 4 | 2 — Navigation | `Header.js` | 1 day |
| 5 | 3 — Homepage | Refactor or new `Home.js` | 2 days |
| 6 | 4 — Newsroom cards | `ArticleCard.js`, `Main.js`, `NewsLayout.js` | 2 days |
| 7 | 6 — Article / story detail | `ArticleDetail.js` | 1 day |
| 8 | 7 — Explainers | `ExplainHome.js`, `ExplainerPage.js` | 2 days |
| 9 | 8 — Blog | `BlogHome.js`, `BlogPost.js` | 1 day |
| 10 | 9 — Library and retention | New library pages, `followSlice.js`, `contextFeedbackSlice.js` | 2 days |
| 11 | 5 — Context Bridge | `contextBridges.js`, bridge UI components | 2 days |
| 12 | Search | `SearchResults.js`, overlay | 1 day |
| 13 | 10 — Architecture PoC | PoC branch only | 2–3 days |
| 14 | 10 — SSR migration | Full migration after PoC approval | 3–5 days |
| 15 | 11 — Performance | Image pipeline, fonts, SW design doc | 2 days |
| 16 | 13 — CI gates | `.github/workflows/quality.yml`, supporting scripts | 1–2 days |
| **Total** | | | **~4–5 weeks** |

---

## Final Verification

After all phases complete, verify against Journal 2.0 §3 success criteria manually:

**UX**
- [ ] First-time user identifies Explainers and Newsroom within 5 seconds (user test or heuristic)
- [ ] Users can reach either product without opening the menu
- [ ] Simple / Technical / Interview Prep are self-explanatory
- [ ] No critical task requires an undiscoverable gesture
- [ ] Every article ends with a meaningful next action
- [ ] Every external story clearly identifies the original publisher
- [ ] Feed controls do not dominate the first mobile viewport

**Visual design**
- [ ] One coherent design language across all sections
- [ ] Strong hierarchy without excessive cards or pills
- [ ] Editorial variation without layout randomness
- [ ] No decorative interaction that delays reading
- [ ] Mobile and desktop feel intentionally designed

**SEO**
- [ ] Original content in initial HTML (verified via curl or `check-no-js.js`)
- [ ] Metadata and structured data complete on all original pages
- [ ] No thin pages competing with original publishers
- [ ] Crawlable topic and category navigation

**Retention**
- [ ] Follow Topic, Follow Publication, Follow Story working
- [ ] Continue Reading restores position
- [ ] Since Your Last Visit shows meaningful, not empty updates
- [ ] Context Bridge surfaces bidirectionally
- [ ] Email and RSS available; no intrusive prompts

**Accessibility**
- [ ] WCAG 2.2 AA — zero automated critical violations
- [ ] Complete keyboard operation for all flows
- [ ] Screen reader tested (VoiceOver + NVDA) on homepage, one Explainer, one news story
- [ ] Reduced motion: all animations disabled
- [ ] 200% text zoom: no content clipped or lost

**Performance**
- [ ] Lab Lighthouse medians meet targets from §11.1
- [ ] Field INP < 150ms (measured via RUM after launch)
- [ ] All CI quality gates pass
