#!/usr/bin/env node
/**
 * Static HTML pre-renderer for Journal.
 *
 * Runs as a postbuild step after `react-scripts build`. For every public
 * route it writes a route-specific index.html into build/ that contains:
 *   – a real <title> and <meta name="description">
 *   – <link rel="canonical"> and Open Graph tags
 *   – JSON-LD structured data
 *   – full semantic HTML (h1, h2, article, ul > li > a …) inside #root
 *
 * Crawlers (curl, Googlebot with JS off) see the real content immediately.
 * When JavaScript loads, React replaces #root as usual.
 *
 * Static files take precedence over the catch-all rewrite on both Netlify and
 * Vercel. Routes with no static file (the news reader, the studio) are
 * rewritten to app.html, the empty shell, so they never serve the homepage's
 * content or canonical URL.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { build as esbuild } from 'esbuild';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BUILD_DIR = join(ROOT, 'build');

// Domain, name and author all come from src/config/site.json.
const site = JSON.parse(readFileSync(join(ROOT, 'src/config/site.json'), 'utf8'));
const SITE_URL = site.url;
const SITE_NAME = site.name;
const AUTHOR_SITE = site.authorUrl;

// ── 1. Bundle the pure-data source modules for Node use ──────────────────────

const DATA_BUNDLE = join(__dirname, '_ssr_data_tmp.mjs');

await esbuild({
  entryPoints: [join(__dirname, 'ssr-data.js')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: DATA_BUNDLE,
  // Source files are authored as ES modules even though package.json
  // does not set "type":"module". esbuild handles this correctly.
  resolveExtensions: ['.js', '.mjs'],
});

// ── 2. Import bundled data ────────────────────────────────────────────────────

const {
  allExplainers,
  CATEGORIES,
  blogPosts,
  AUTHOR,
  formatPostDate,
  postReadingTime,
  HOME_COPY,
  DEPTHS,
  parseBlocks,
  labelsFor,
  groupPieces,
  IDEA,
  SCENARIOS,
  runModel,
  caption,
  START_HERE,
  getBySlug,
  guides,
  QUESTIONS,
  helpsToKnow,
  nextIn,
  related,
} = await import(DATA_BUNDLE);

// ── 3. Load the CRA build template ───────────────────────────────────────────
//
// build/index.html contains the hashed <script> and <link> tags produced by
// webpack. We keep those intact and only mutate <head> metadata and #root.

const TEMPLATE = readFileSync(join(BUILD_DIR, 'index.html'), 'utf8');
if (!TEMPLATE.includes('<div id="root"></div>')) {
  throw new Error('build/index.html is not a fresh CRA shell; run `npm run build`.');
}
writeFileSync(join(BUILD_DIR, 'app.html'), TEMPLATE, 'utf8');

// Enough styling for the static page to look like the site before React mounts.
const STATIC_CSS = `
.static{max-width:1760px;margin:0 auto;padding:18px clamp(16px,4vw,64px);font:400 19px/1.55 Newsreader,Georgia,serif}.static h1,.static h2,.static h3{font-family:Fraunces,Georgia,serif}
.static *{margin:0;padding:0}.static ul,.static ol{list-style:none}.static a{color:inherit;text-underline-offset:.2em;text-decoration-thickness:1px}
.static nav ul,.static nav ol{display:flex;flex-wrap:wrap;gap:8px 22px;font:480 15px/1.5 Inter,Arial,sans-serif}
.static main{padding-block:40px}.static h1,.static h2,.static h3{font-weight:420;line-height:1.04;letter-spacing:-.025em}
.static h1{font-size:clamp(42px,8vw,128px);margin:16px 0 24px}.static h2{font-size:clamp(28px,3.4vw,52px);margin:44px 0 14px}.static h3{font-size:28px}
.static p{max-width:66ch;margin-bottom:.75em}.static main li{padding:12px 0;border-top:1px solid #8a837555}.static main nav li{border:0;padding:0}.static main li a{text-decoration:none}.static pre{overflow-x:auto;padding:14px 16px;background:#e9e3d7;margin-bottom:.75em}.static code{font:15px/1.5 "JetBrains Mono",Menlo,monospace}.static details{margin:.5em 0}.static summary{cursor:pointer;font:500 15px/2 Inter,Arial,sans-serif}
`.replace(/\n/g, '');

// ── Utilities ─────────────────────────────────────────────────────────────────

/** HTML-encode text content */
const e = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** Attribute-encode (double-quote context) */
const a = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;');

/** slug → id for heading anchors */
const headingId = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Produce the final HTML page string.
 *
 * @param {object} opts
 * @param {string} opts.title        – <title> text
 * @param {string} opts.description  – meta description text
 * @param {string} opts.canonical    – full canonical URL
 * @param {string} opts.jsonLd       – serialised JSON-LD object (no <script> wrapper)
 * @param {string} opts.bodyHtml     – semantic HTML injected inside #root
 */
function buildPage({ title, description, canonical, jsonLd, bodyHtml, published }) {
  let html = TEMPLATE;

  // ── <title> ─────────────────────────────────────────────────────────────────
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${e(title)}</title>`);

  // ── <meta name="description"> ───────────────────────────────────────────────
  html = html.replace(
    /<meta\s+name="description"[^>]*>/,
    () => `<meta name="description" content="${a(description)}" />`,
  );

  // ── Canonical + OG + JSON-LD (injected before </head>) ──────────────────────
  const headExtras = [
    `<style>${STATIC_CSS}</style>`,
    `<link rel="canonical" href="${a(canonical)}" />`,
    `<meta property="og:site_name" content="${a(SITE_NAME)}" />`,
    `<meta property="og:title" content="${a(title)}" />`,
    `<meta property="og:description" content="${a(description)}" />`,
    `<meta property="og:url" content="${a(canonical)}" />`,
    `<meta property="og:type" content="${published ? 'article' : 'website'}" />`,
    published ? `<meta property="article:published_time" content="${a(published)}" />` : null,
    `<meta property="og:image" content="${SITE_URL}/android-chrome-512x512.png" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${a(title)}" />`,
    `<meta name="twitter:description" content="${a(description)}" />`,
    jsonLd
      ? `<script type="application/ld+json">${jsonLd.replace(/</g, '\\u003c')}</script>`
      : null,
  ]
    .filter(Boolean)
    .join('\n    ');

  html = html.replace('</head>', () => `    ${headExtras}\n  </head>`);

  // ── Pre-rendered content inside #root ────────────────────────────────────────
  // React replaces #root on mount; this content is for crawlers and
  // users whose JS is slow / disabled.
  html = html.replace(
    '<div id="root"></div>',
    () => `<div id="root"><div class="static">\n${bodyHtml}\n</div></div>`,
  );

  return html;
}

const written = [];

/** Write build/<routePath>/index.html, creating dirs as needed. */
function writeRoute(routePath, html, lastmod) {
  written.push({ path: routePath, lastmod });
  const segments = routePath.split('/').filter(Boolean);
  const dir =
    segments.length === 0
      ? BUILD_DIR
      : join(BUILD_DIR, ...segments);
  mkdirSync(dir, { recursive: true });
  const dest = join(dir, 'index.html');
  writeFileSync(dest, html, 'utf8');
}

// ── Shared navigation snippet (inside #root) ──────────────────────────────────
const NAV = `
<nav aria-label="Site navigation">
  <ul>
    <li><a href="/">Explainers</a></li>
    <li><a href="/news">News</a></li>
    <li><a href="/blog">Blog</a></li>
    <li><a href="/about">About</a></li>
  </ul>
</nav>`;

const FOOTER = `
<footer>
  <nav aria-label="Footer navigation">
    <a href="/">Explainers</a> ·
    <a href="/news">News</a> ·
    <a href="/blog">Blog</a> ·
    <a href="/about">About</a> ·
    <a href="${AUTHOR_SITE}" rel="noopener noreferrer">${new URL(AUTHOR_SITE).host}</a>
  </nav>
  <p>Journal · © ${new Date().getFullYear()} <a href="${AUTHOR_SITE}">${e(AUTHOR.name)}</a></p>
</footer>`;

// ── Helper: category label lookup ─────────────────────────────────────────────
const catShort = (catId) =>
  CATEGORIES.find((c) => c.id === catId)?.short ?? catId;

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: / — Homepage
// ════════════════════════════════════════════════════════════════════════════════
{

  const featured = START_HERE.map(getBySlug).filter(Boolean);

  const topicBlocks = CATEGORIES.map((cat) => `
    <section aria-label="${a(cat.label)}">
      <h3><a href="/topic/${cat.id}">${e(cat.short)}</a></h3>
      <p>${e(cat.blurb)}</p>
      <ul>${allExplainers.filter((exp) => exp.category === cat.id).map((exp) => `
        <li><a href="/explained/${exp.slug}">${e(exp.title)}</a> <small>${exp.readingTime} min</small></li>`).join('')}
      </ul>
    </section>`).join('');

  // The live model, written out: the idea at each depth, then what happens.
  const modelStates = runModel(SCENARIOS.plain.program);
  const model = DEPTHS.map(({ id, label }) => `
    <h3>${e(label)}: ${e(IDEA[id].title)}</h3>
    <p>${e(IDEA[id].text)}</p>
    <ol>${modelStates.map((state) => `<li>${e(caption(state, id))}</li>`).join('')}</ol>`).join('');

  const featuredItems = featured.map((exp) => `
      <li>
        <article>
          <a href="/explained/${exp.slug}">
            <span>${e(catShort(exp.category))}</span>
            <h3>${e(exp.title)}</h3>
            <p>${e(exp.promise)}</p>
            <small>${exp.readingTime} min read</small>
          </a>
        </article>
      </li>`).join('');

  const bodyHtml = `
${NAV}
<main>
  <section aria-labelledby="hero-heading">
    <h1 id="hero-heading">${e(HOME_COPY.title)}</h1>
    <p>${e(HOME_COPY.lead)}</p>
    <ul>${QUESTIONS.map(([q, to]) => `<li><a href="${a(to)}">${e(q)}</a></li>`).join('')}</ul>
  </section>

  <section aria-labelledby="guides-heading">
    <h2 id="guides-heading">${e(HOME_COPY.guidesTitle)}</h2>
    <p>${e(HOME_COPY.guidesLead)}</p>
    <ul>${allExplainers.filter((exp) => exp.kind === 'guide').map((g) => `
      <li><h3><a href="/explained/${g.slug}">${e(g.title)}</a></h3><p>${e(g.promise)}</p><small>${g.chapterCount} chapters</small></li>`).join('')}
    </ul>
  </section>

  <section aria-labelledby="model-heading">
    <h2 id="model-heading">The event loop, at three depths</h2>${model}
    <p><a href="/explained/javascript-event-loop">Read the whole piece on the event loop</a></p>
  </section>

  <section aria-labelledby="featured-heading">
    <h2 id="featured-heading">${e(HOME_COPY.startTitle)}</h2>
    <ul>${featuredItems}
    </ul>
  </section>

  <section aria-labelledby="all-heading">
    <h2 id="all-heading">${e(HOME_COPY.allTitle)}</h2>${topicBlocks}
  </section>
</main>
${FOOTER}`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL + '/',
    description:
      HOME_COPY.description,
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR_SITE },
  });

  const html = buildPage({
    title: `${SITE_NAME}: ${HOME_COPY.title}`,
    description:
      HOME_COPY.description,
    canonical: SITE_URL + '/',
    jsonLd,
    bodyHtml,
  });

  writeRoute('/', html);
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /explained/:slug — Individual explainer articles
// ════════════════════════════════════════════════════════════════════════════════
{

  const inline = (parts) => parts.map((p) => {
    if (p.code) return `<code>${e(p.code)}</code>`;
    return p.href ? `<a href="${a(p.href)}">${e(p.text)}</a>` : e(p.text);
  }).join('');
  const rich = (text) => parseBlocks(text)
    .map((b) => (b.type === 'code' ? `<pre><code>${e(b.text)}</code></pre>` : `<p>${inline(b.parts)}</p>`))
    .join('');

  /** One section: the first depth in full, the deeper ones folded beneath it. */
  const renderSection = (section, labels) => {
    const heading = labels[section.type];
    const { content, items } = section;
    if (heading && items) {
      const list = section.type === 'numbers'
        ? `<dl>${items.map(([n, text]) => `<dt><strong>${e(n)}</strong></dt><dd>${e(text)}</dd>`).join('')}</dl>`
        : `<ol>${items.map(([name, text]) => `<li><strong>${e(name)}</strong> ${e(text)}</li>`).join('')}</ol>`;
      return `<h2 id="${section.type}">${e(heading)}</h2>${list}`;
    }
    if (!heading || !content) return '';

    let html = `<h2 id="${section.type}">${e(heading)}</h2>`;
    if (typeof content === 'string') {
      html += rich(content);
    } else {
      html += rich(content.simple);
      html += DEPTHS.slice(1).filter((d) => content[d.id])
        .map((d) => `<details><summary>${e(d.label)}</summary>${rich(content[d.id])}</details>`).join('');
    }
    if (section.links) {
      html += `<ul>${section.links.map((l) => `<li><a href="${a(l.url)}" rel="noopener noreferrer">${e(l.label)}</a></li>`).join('')}</ul>`;
    }
    return html;
  };

  /** A guide: every chapter in full, answers folded, a contents list first. */
  const renderGuide = ({ chapters }) => {
    const text = (t) => inline(parseBlocks(t)[0].parts);
    return `<nav aria-label="Chapters"><h2>Chapters</h2><ol>${chapters.map((c) => `<li><a href="#${c.id}">${e(c.title)}</a></li>`).join('')}</ol></nav>
    ${chapters.map((c) => `<section id="${c.id}"><h2>${e(c.title)}</h2>
      ${c.ask ? `<p><strong>${text(c.ask.q)}</strong></p><details><summary>Answer</summary><p>${text(c.ask.options[c.ask.answer])}. ${text(c.ask.why)}</p></details>` : ''}
      ${rich(c.body)}
      ${c.trap ? `<h3>Where people slip</h3>${rich(c.trap)}` : ''}
      ${c.interview ? `<details><summary>If you are asked this in an interview</summary>${rich(c.interview)}</details>` : ''}
    </section>`).join('\n    ')}
    <h2>From memory</h2><dl>${chapters.flatMap((c) => c.cards).map(([q, answer]) => `<dt>${text(q)}</dt><dd>${text(answer)}</dd>`).join('')}</dl>`;
  };

  /** A story: every scene in words, with its pictures, the engineering folded. */
  const renderStory = (s) => {
    const words = (list) => (list || []).map((t) => `<p>${inline(parseBlocks(t)[0].parts)}</p>`).join('');
    return `${words(s.opening)}
    ${s.scenes.map((x) => `<section id="${x.id}"><h2>${e(x.title)}</h2>${words(x.say)}${x.notes ? `<ul>${x.notes.map((n) => `<li>${e(n)}</li>`).join('')}</ul>` : ''}${x.image ? `<img src="${a(x.image.src)}" width="${x.image.w}" height="${x.image.h}" alt="${a(x.image.alt)}" loading="lazy">` : ''}${words(x.then)}${[x.under, ...(x.more || [])].filter(Boolean).map(([t, u]) => `<details><summary>${e(t)}</summary>${rich(u)}</details>`).join('')}</section>`).join('\n    ')}
    <section><h2>${e(s.ending.title)}</h2>${words(s.ending.say)}${words([s.ending.then])}${s.ending.after ? `<details><summary>${e(s.ending.after[0])}</summary>${rich(s.ending.after[1])}</details>` : ''}</section>
    ${s.ending.link ? `<p><a href="${a(s.ending.link[1])}" rel="noopener noreferrer">${e(s.ending.link[0])}</a></p>` : ''}`;
  };

  for (const explainer of allExplainers) {
    const cat = CATEGORIES.find((c) => c.id === explainer.category);
    const sections = explainer.kind === 'story' ? renderStory(explainer) : explainer.kind === 'guide' ? renderGuide(guides.find((g) => g.slug === explainer.slug)) : explainer.sections.map((s) => renderSection(s, labelsFor(explainer))).filter(Boolean).join('\n    ');
    const pubDate = new Date(explainer.publishedAt + 'T00:00:00').toLocaleDateString(
      'en-US',
      { year: 'numeric', month: 'long', day: 'numeric' },
    );

    const next = nextIn(explainer);
    const first = helpsToKnow(explainer);
    const whereNext = [
      ...(next ? [{ piece: next, why: `Next in ${cat.short}`, to: `/explained/${next.slug}` }] : []),
      ...related(explainer),
    ].map(({ piece, why, to }) => `<li>${e(why)}: <a href="${a(to)}">${e(piece.title)}</a></li>`).join('');

    const bodyHtml = `
${NAV}
<main>
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Explainers</a></li>
      ${cat ? `<li><a href="/topic/${cat.id}">${e(cat.short)}</a></li>` : ''}
      <li aria-current="page">${e(explainer.title)}</li>
    </ol>
  </nav>

  <article>
    ${cat ? `<a href="/topic/${cat.id}" rel="tag">${e(cat.label)}</a>` : ''}
    <h1>${e(explainer.title)}</h1>
    <p>${e(explainer.promise)}</p>
    <p>
      <time datetime="${a(explainer.publishedAt)}">${pubDate}</time>
      · ${explainer.readingTime} min read
    </p>
    ${first.length ? `<p>Read first: ${first.map((x) => `<a href="/explained/${x.slug}">${e(x.title)}</a>`).join(', ')}</p>` : ''}

    ${sections}
  </article>

  <nav aria-label="Where to go from here">
    <h2>Where to go from here</h2>
    <ul>${whereNext}</ul>
  </nav>

  <p><a href="/">← Back to all explainers</a></p>
</main>
${FOOTER}`;

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: explainer.title,
      description: explainer.promise,
      url: `${SITE_URL}/explained/${explainer.slug}`,
      datePublished: explainer.publishedAt,
      author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR_SITE },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      articleSection: cat?.label ?? '',
    });

    const html = buildPage({
      title: `${explainer.title} · ${SITE_NAME}`,
      description: explainer.promise,
      canonical: `${SITE_URL}/explained/${explainer.slug}`,
      published: explainer.publishedAt,
      jsonLd,
      bodyHtml,
    });

    writeRoute(`/explained/${explainer.slug}`, html, explainer.publishedAt);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /topic/:categoryId — Topic index pages
// ════════════════════════════════════════════════════════════════════════════════
{

  for (const cat of CATEGORIES) {
    const explainers = allExplainers.filter((exp) => exp.category === cat.id);

    const items = groupPieces(explainers).map(({ title, pieces }) => {
      const h = title ? 'h3' : 'h2';
      return `${title ? `<h2>${e(title)}</h2>` : ''}
  <ul>${pieces.map((exp) => `
    <li><${h}><a href="/explained/${exp.slug}">${e(exp.title)}</a></${h}><p>${e(exp.promise)}</p><small>${exp.source ? `${e(exp.source)}, ` : ''}${exp.readingTime} min</small></li>`).join('')}
  </ul>`;
    }).join('');

    const bodyHtml = `
${NAV}
<main>
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Explainers</a></li>
      <li aria-current="page">${e(cat.short)}</li>
    </ol>
  </nav>

  <h1>${e(cat.short)}</h1>
  <p>${e(cat.blurb)}</p>

  ${items}

  <p><a href="/">← Back to all topics</a></p>
</main>
${FOOTER}`;

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: cat.label,
      description: cat.blurb,
      url: `${SITE_URL}/topic/${cat.id}`,
      author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR_SITE },
      hasPart: explainers.map((exp) => ({
        '@type': 'Article',
        headline: exp.title,
        url: `${SITE_URL}/explained/${exp.slug}`,
      })),
    });

    const html = buildPage({
      title: `${cat.label} · ${SITE_NAME}`,
      description: cat.blurb,
      canonical: `${SITE_URL}/topic/${cat.id}`,
      jsonLd,
      bodyHtml,
    });

    writeRoute(`/topic/${cat.id}`, html);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /blog — Blog index
// ════════════════════════════════════════════════════════════════════════════════
{

  const items = blogPosts
    .map((post) => {
      const tags = post.tags
        .map(
          (t) =>
            `<a href="/blog/tag/${encodeURIComponent(t.toLowerCase())}" rel="tag">${e(t)}</a>`,
        )
        .join(' · ');
      const readTime = postReadingTime(post);
      return `
      <li>
        <article>
          <h2><a href="/blog/${post.slug}">${e(post.title)}</a></h2>
          <p>${e(post.excerpt)}</p>
          <p>
            <time datetime="${a(post.date)}">${formatPostDate(post.date)}</time>
            · ${readTime} min read
            · ${tags}
          </p>
        </article>
      </li>`;
    })
    .join('');

  const bodyHtml = `
${NAV}
<main>
  <h1>Blog</h1>
  <p>Essays and case studies on engineering, design, and craft by ${e(AUTHOR.name)}.</p>
  <ul>${items}
  </ul>
</main>
${FOOTER}`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE_NAME} Blog`,
    url: `${SITE_URL}/blog`,
    description:
      'Essays and case studies on engineering, design, and craft by Mriganka Bora.',
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR_SITE },
    blogPost: blogPosts.slice(0, 10).map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: post.date,
    })),
  });

  const html = buildPage({
    title: `Blog · ${SITE_NAME}`,
    description: `Essays and case studies on engineering, design, and craft by ${AUTHOR.name}.`,
    canonical: `${SITE_URL}/blog`,
    jsonLd,
    bodyHtml,
  });

  writeRoute('/blog', html);
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /blog/:slug — Individual blog posts
// ════════════════════════════════════════════════════════════════════════════════
{

  /** Render one blog content block to HTML. */
  const renderBlock = (block, idx) => {
    switch (block.type) {
      case 'h2':
        return `<h2 id="${headingId(block.text)}">${e(block.text)}</h2>`;
      case 'h3':
        return `<h3>${e(block.text)}</h3>`;
      case 'quote':
        return `<blockquote><p>${e(block.text)}</p></blockquote>`;
      case 'ul':
        return (
          '<ul>' +
          block.items.map((item) => `<li>${e(item)}</li>`).join('') +
          '</ul>'
        );
      default:
        return `<p>${e(block.text)}</p>`;
    }
  };

  for (const post of blogPosts) {
    const content = post.content.map(renderBlock).join('\n    ');
    const tags = post.tags
      .map(
        (t) =>
          `<a href="/blog/tag/${encodeURIComponent(t.toLowerCase())}" rel="tag">${e(t)}</a>`,
      )
      .join(' · ');
    const readTime = postReadingTime(post);

    // Find adjacent posts for navigation
    const idx = blogPosts.findIndex((p) => p.slug === post.slug);
    const prevPost = blogPosts[idx + 1]; // older
    const nextPost = blogPosts[idx - 1]; // newer

    const postNav = `
    <nav aria-label="Post navigation">
      ${prevPost ? `<a href="/blog/${prevPost.slug}" rel="prev">← ${e(prevPost.title)}</a>` : ''}
      ${nextPost ? `<a href="/blog/${nextPost.slug}" rel="next">${e(nextPost.title)} →</a>` : ''}
    </nav>`;

    const bodyHtml = `
${NAV}
<main>
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="/blog">Blog</a></li>
      <li aria-current="page">${e(post.title)}</li>
    </ol>
  </nav>

  <article>
    <header>
      <p>${tags}</p>
      <h1>${e(post.title)}</h1>
      <p>${e(post.excerpt)}</p>
      <p>
        <time datetime="${a(post.date)}">${formatPostDate(post.date)}</time>
        · ${readTime} min read
      </p>
    </header>

    ${content}

    <footer>
      <h2>${e(AUTHOR.name)}</h2>
      <p>${e(AUTHOR.bio)}</p>
    </footer>
  </article>

  ${postNav}

  <p><a href="/blog">← Back to the index</a></p>
</main>
${FOOTER}`;

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: post.date,
      keywords: post.tags.join(', '),
      author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR_SITE },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    });

    const html = buildPage({
      title: `${post.title} · ${SITE_NAME}`,
      description: post.excerpt,
      canonical: `${SITE_URL}/blog/${post.slug}`,
      published: post.date,
      jsonLd,
      bodyHtml,
    });

    writeRoute(`/blog/${post.slug}`, html, post.date);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /about
// ════════════════════════════════════════════════════════════════════════════════
{

  const bodyHtml = `
${NAV}
<main>
  <article>
    <h1>Hello, I am ${e(AUTHOR.name.split(' ')[0])}.</h1>

    <p>
      I am a software engineer who builds for the web, with years of work in
      Vue, React, TypeScript, and GraphQL, much of it on products serving very
      large audiences. I grew up in Assam, and the Brahmaputra still does most
      of my best debugging.
    </p>
    <p>
      This site has two halves. The blog is where I publish essays and case
      studies: how my projects were built, what broke, and what the breakage taught.
      It is deliberately small and deliberately mine.
    </p>
    <p>
      The other half is the <a href="/news">News section</a>: a reader I built
      for my own daily information diet, with curated sources, political-bias labels,
      a capped read-later queue, and bookmarks.
    </p>
    <p>
      If you want to get in touch, email works best. I read everything, even when
      I am slow to reply.
    </p>

    <dl>
      <div>
        <dt>Currently</dt>
        <dd>Software engineer, large-scale consumer web</dd>
      </div>
      <div>
        <dt>Stack</dt>
        <dd>Vue, React, TypeScript, GraphQL, Node</dd>
      </div>
      <div>
        <dt>Projects</dt>
        <dd>Custom Color Palette, this site and its news reader</dd>
      </div>
      <div>
        <dt>Based</dt>
        <dd>Assam, India</dd>
      </div>
    </dl>
  </article>

  <nav aria-label="Explore the site">
    <h2>Explore</h2>
    <ul>
      <li><a href="/">Explainers</a>: how AI, browsers and JavaScript work</li>
      <li><a href="/blog">Blog</a>: essays and case studies</li>
      <li><a href="/news">News</a>: the reader I built for myself</li>
    </ul>
  </nav>
</main>
${FOOTER}`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${AUTHOR.name}`,
    url: `${SITE_URL}/about`,
    description: AUTHOR.bio,
    author: {
      '@type': 'Person',
      name: AUTHOR.name,
      url: AUTHOR_SITE,
      jobTitle: 'Software Engineer',
      sameAs: [AUTHOR_SITE],
    },
  });

  const html = buildPage({
    title: `About · ${SITE_NAME}`,
    description: `${AUTHOR.name} is a software engineer writing about the web, AI, and craft. ${AUTHOR.tagline}`,
    canonical: `${SITE_URL}/about`,
    jsonLd,
    bodyHtml,
  });

  writeRoute('/about', html);
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /blog/tag/:tag
// ════════════════════════════════════════════════════════════════════════════════
for (const tag of [...new Set(blogPosts.flatMap((p) => p.tags))]) {
  const posts = blogPosts.filter((p) => p.tags.includes(tag));
  const path = `/blog/tag/${encodeURIComponent(tag.toLowerCase())}`;
  const description = `${posts.length} ${posts.length === 1 ? 'essay' : 'essays'} about ${tag} by ${AUTHOR.name}.`;
  const html = buildPage({
    title: `${tag} · ${SITE_NAME}`,
    description,
    canonical: SITE_URL + path,
    jsonLd: JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: tag, description, url: SITE_URL + path }),
    bodyHtml: `
${NAV}
<main>
  <p><a href="/blog">Blog</a></p>
  <h1>${e(tag)}</h1>
  <ul>${posts.map((p) => `
    <li><h2><a href="/blog/${p.slug}">${e(p.title)}</a></h2><p>${e(p.excerpt)}</p></li>`).join('')}
  </ul>
</main>
${FOOTER}`,
  });
  // Written decoded: static hosts decode the request path before looking it up.
  writeRoute(decodeURIComponent(path), html);
  written[written.length - 1].path = path;
}

// ── Sitemap and robots.txt ────────────────────────────────────────────────────
writeFileSync(join(BUILD_DIR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map(({ path, lastmod }) => `  <url><loc>${e(SITE_URL + path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
writeFileSync(join(BUILD_DIR, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /studio

Sitemap: ${SITE_URL}/sitemap.xml
`);

// ── Cleanup temp bundle ───────────────────────────────────────────────────────
try {
  const { unlinkSync } = await import('fs');
  unlinkSync(DATA_BUNDLE);
} catch {}

console.log(`[prerender] ${written.length} pages, sitemap.xml and robots.txt for ${SITE_URL}`);
