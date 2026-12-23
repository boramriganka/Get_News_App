# Phase 0 — Pre-implementation Audit Baseline

Source of truth: `docs/JOURNAL_UX_UI_IMPLEMENTATION_GUIDE_FINAL.md` (Phase 0).

This directory is the immutable baseline captured **before** any Phase 1+ change.
Re-run the measurements after each phase and diff against these files.

## What was captured

| File | Contents | Method |
|---|---|---|
| `route-manifest.md` | Every real route + real test slugs to use | Static read of `src/routes.js` + content indexes |
| `storage-inventory.md` | Every `localStorage` key actually in use | Source grep + slice inspection |
| `rendering-seo.md` | Rendering model, fonts, robots, structured data, titles | Build inspection + source grep |
| `bundle.md` | JS payload sizes + composition | `npm run build` gzip report + dep inspection |
| `accessibility-static.md` | Code-level a11y findings + runtime procedure | Source inspection |
| `performance-lab-procedure.md` | Exact Lighthouse procedure (could not run here) | — |
| `scores.md` | Score tables to fill in a browser environment | Template |
| `prd-deltas.md` | Where the repo differs from the PRD's assumptions | Cross-check |
| `data-migration-risks.md` | Storage schema + migration risk register | Slice inspection |
| `asset-manifest.json` | Built asset → hashed filename map | Copied from `build/` |
| `built-index-shell.html` | The served HTML shell (proves CSR-only) | Copied from `build/` |

## Environment limitation (must read)

This audit ran in a headless CI container with **no Chrome/Chromium installed**
(`google-chrome`, `chromium`, `lighthouse`, `axe-cli` all unavailable). Therefore
**lab Lighthouse and axe runtime scores were not produced in this pass**. Every
runtime measurement is specified as a reproducible command in
`performance-lab-procedure.md` and `accessibility-static.md`, and `scores.md`
holds the empty tables to populate from a machine with a browser.

Everything that can be determined statically — routes, storage, bundle weight,
rendering model, font strategy, structured-data presence, and a code-level
accessibility review — **was** completed and is recorded here.

## Build provenance

- Node in container: `v22.22.2` (note: `.nvmrc` pins `16`, `netlify.toml` pins `20` — see `prd-deltas.md`)
- `npm run build` exit code: `0`
- Total `build/` size: 5.6 MB
- Captured: 2026-06-20
