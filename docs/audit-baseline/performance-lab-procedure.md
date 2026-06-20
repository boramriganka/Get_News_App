# Performance — Lab Measurement Procedure

Lighthouse could not run in this container (no Chrome). This file is the exact,
reproducible procedure to capture the lab baseline on a machine with Chrome.
Store the JSON under `docs/audit-baseline/lighthouse/` and the medians in
`scores.md`. Lab and field are kept separate per PRD §0.4.

## Routes to test (real slugs only)

```
/
/explained/how-chatgpt-works
/topic/ai
/news
/news/tech
/blog
/blog/building-a-news-reader-i-actually-use
```

## Commands

```bash
npm run build
npx serve -s build -l 5000 &
npx wait-on http://localhost:5000

# Three runs per route, BOTH presets. Keep all JSON; compute the median per metric.
ROUTES=( "/" "/explained/how-chatgpt-works" "/topic/ai" "/news" "/news/tech" \
         "/blog" "/blog/building-a-news-reader-i-actually-use" )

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
```

Then compute medians (Performance, Accessibility, SEO, Best-Practices, LCP, TBT,
CLS, FCP) and write them into `scores.md`. **Median of three, never best run.**

## Field (RUM) — separate, post-launch

Lighthouse cannot measure real INP. Per PRD §0.4, add `web-vitals` reporting to a
self-hosted `/api/vitals` endpoint (no third-party analytics) and read INP/LCP/CLS
p75 from field data after deploy. Do not merge lab and field numbers in one table.

## What we already know will dominate the lab result

The 414 kB-gzipped single `main.js` (see `bundle.md`) plus a render-blocking
Google Fonts stylesheet (see `rendering-seo.md`) will dominate TBT and LCP on the
mobile preset. Expect the mobile Performance score to be well below the PRD's 95
target until (a) the entry bundle is split and (b) fonts are self-hosted/preloaded.
Treat the first captured numbers as the regression baseline, not the goal.
