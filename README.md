https://journalofficial.vercel.app/

# Engineering intelligence lab

A self-updating public engineering lab: it turns frontend, AI, and
programming news into explainers, checklists, and high-signal field notes —
on top of a human-written blog. Built with React, Redux Toolkit, and
styled-components. **Runs entirely on free infrastructure: no paid APIs, no
paid models.**

Two content modes (see [docs/STRATEGY.md](docs/STRATEGY.md)):

- **Evergreen** — long-form essays, case files, and explainers, written by a
  human (`/`, `/blog/:slug`).
- **Tech Radar** — a semi-automated signal engine (`/radar`). A scheduled
  pipeline fetches public sources (Hacker News, official engineering blogs,
  GitHub releases, arXiv), normalizes, dedupes, clusters, and scores the
  items, then turns the best clusters into structured drafts. Short signal
  notes and a daily briefing can auto-publish behind a safety gate;
  everything else waits in an editorial queue for human review
  (`/radar/queue`). It fetches every 20 minutes but publishes selectively —
  the system is an assistant, not an author.

There is also a news reader tucked under `/news` (the original app this repo
started as).

## Running it

```bash
npm install
npm start            # the site, on localhost
npm run radar:test   # pipeline unit tests
npm run radar:all    # run the radar pipeline once (fetch → cluster → drafts)
npm run radar:review # editorial queue CLI
```

The radar is scheduled by `.github/workflows/tech-radar.yml` (free
public-repo Actions minutes) and "publishes" by committing JSON to
`src/data/radar/`, which redeploys the site. No API keys or secrets are
required anywhere in the radar. Optionally, a **local** Ollama model can
write draft summaries (`RADAR_LLM=ollama`) — still free, still on your
machine. Operations guide: [docs/TECH_RADAR.md](docs/TECH_RADAR.md).

(The legacy `/news` reader proxies NewsAPI's free developer tier via
`api/news.js`; the radar does not depend on it.)

## License

[MIT](https://choosealicense.com/licenses/mit/)
