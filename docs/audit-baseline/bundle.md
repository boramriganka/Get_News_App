# Bundle / JS Payload Baseline

From `npm run build` (CRA / webpack 5, production, exit 0). Gzip figures are from
the CRA build report; raw figures from `ls` on `build/static/js`.

## Headline number

| Artifact | Raw | Gzipped |
|---|---|---|
| **`main.[hash].js`** | **1.56 MB** | **414.18 kB** |
| Largest async chunk | 10.5 kB | 3.59 kB |
| All other chunks (each) | ≤ 8 kB | ≤ 2.8 kB |
| CSS bundle | none | none (styled-components is CSS-in-JS → all in JS) |
| Total `build/` | — | 5.6 MB (incl. images, fonts not included — they're remote) |

**414 kB gzipped of JavaScript in a single eagerly-loaded main bundle is the
single biggest performance risk in the repo.** PRD performance targets
(Lighthouse mobile ≥ 95, TBT < 150 ms, LCP < 2.0 s) are not credible against a
payload this size on mid-tier mobile until it is split.

## Why the main bundle is large

1. **All editorial content is statically imported into the entry graph.**
   `src/explainers/index.js` statically `import`s all 23 explainers; blog posts
   in `src/data/` are statically imported. Raw source: `src/explainers` 512 KB,
   `src/data` 740 KB. None of this is route-split — visiting `/news` still ships
   every explainer's prose.
2. **Material-UI.** `node_modules/@mui` is 151 MB on disk. Imports *are* done via
   deep paths (`@mui/material/Button`, `@mui/icons-material/Sort` — 0 barrel
   `from '@mui/material'` imports), so tree-shaking is working, but MUI +
   `@emotion` still contribute substantial weight alongside `styled-components`
   (two CSS-in-JS runtimes shipped together).
3. **Two styling runtimes.** `styled-components` (app) **and** `@emotion`
   (MUI's engine) are both bundled.
4. **No route-level code splitting.** The only `React.lazy` boundary in the whole
   app is `src/components/explainers/interactives/index.js` (the 15 registered
   interactive demos). Every top-level route component is in `main.js`.

## Code-splitting state vs PRD §12.3

- PRD §12.3: "do NOT blanket-`React.lazy` route components; the SSR framework
  handles route splitting; only lazy-load heavy interactives/filters/editors."
- Reality today: there is **no SSR framework and no route splitting at all**;
  only the interactives are lazy. So the PRD's preferred end-state depends on the
  Phase 11 architecture decision. Until then, the 414 kB entry bundle stands.

## Per-chunk gzip (top of report)

```
414.18 kB  main.js
  3.59 kB  969.chunk.js
  2.77 kB  985.chunk.js
  2.72 kB  486.chunk.js
  2.70 kB  147.chunk.js
  ... (remaining async chunks all ≤ 2.6 kB)
```

Full asset map saved as `asset-manifest.json`.

## Note on bundle attribution tooling

`source-map-explorer` could not attribute the main bundle in this environment:
it errored with *"source map refers to generated column Infinity on line 2"*
(a known issue with CRA's single-line minified output + this SME version). Re-run
in the browser-environment pass with `webpack-bundle-analyzer` (via
`craco`/`source-map-explorer` upgrade) to get an exact module treemap. The
composition above is derived from the import graph and dependency sizes, which is
sufficient to direct the first optimization (split editorial content + reconsider
shipping both MUI and styled-components).
