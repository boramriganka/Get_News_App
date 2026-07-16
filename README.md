https://journalofficial.vercel.app/

# Journal

An engineering intelligence lab: it turns frontend, AI, and programming news
into source-linked signals, briefings, and field notes — with a human-written
blog one level down. Built with React, Redux Toolkit, and styled-components.
**Runs entirely on free infrastructure: no paid APIs, no paid models.**

The site has two primary features plus a personal section (see
[docs/STRATEGY.md](docs/STRATEGY.md)):

- **Tech Radar** — the homepage (`/`). A scheduled pipeline fetches public
  sources (Hacker News, official engineering blogs, GitHub releases, arXiv),
  normalizes, dedupes, clusters, and scores the items, then turns the best
  clusters into structured drafts. Short signal notes and a daily briefing
  can auto-publish behind a safety gate; everything else waits in an
  editorial queue for human review (`/radar/queue`). It fetches every 20
  minutes but publishes selectively — the system is an assistant, not an
  author.
- **News** — a reader under `/news` (the original app this repo started as).
- **Personal blog** — long-form essays and case files at `/blog`, linked from
  the menu and footer.

## Screenshots

Captured from a local build of the app (`npm start`), light theme, desktop
viewport.

### Explainers home (`/`)

The public homepage: plain-English explainers browsable by topic.

![Explainers home](docs/screenshots/01-explainers-home.jpg)

### Explainer detail (`/explained/:slug`)

An individual explainer with reader-mode switching (ELI5 / Developer /
Interview).

![Explainer detail](docs/screenshots/02-explainer-detail.jpg)

### Topic page (`/topic/:categoryId`)

Explainers filtered by topic — AI, Frontend, JavaScript, React, and more.

![Topic page](docs/screenshots/03-topic-page.jpg)

### Tech Radar studio (`/studio`)

The internal signal engine: live signal stream, published notes, daily
briefing, and editorial queue counts.

![Tech Radar studio](docs/screenshots/04-tech-radar.jpg)

### Radar signal note (`/studio/post/:id`)

A generated, source-attributed signal note with a "why it matters"
breakdown.

![Radar signal note](docs/screenshots/07-radar-signal-post.jpg)

### Personal blog (`/blog`)

Long-form essays and case files, human-written.

![Personal blog](docs/screenshots/05-personal-blog.jpg)

### Blog post (`/blog/:slug`)

A blog post with an auto-generated table of contents.

![Blog post](docs/screenshots/06-blog-post.jpg)

### News reader (`/news`)

The original app this repo started as — categories, filters, a read queue,
and saved articles. Live stories require a NewsAPI key and network access,
so a local run without both shows this reader's empty state.

![News reader](docs/screenshots/08-news-reader.jpg)

### About (`/about`)

![About](docs/screenshots/09-about.jpg)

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
