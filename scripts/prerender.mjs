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
 * Static files take precedence over the catch-all redirect rule on both
 * Netlify and Vercel, so no changes to netlify.toml / vercel.json are needed.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { build as esbuild } from 'esbuild';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BUILD_DIR = join(ROOT, 'build');

// Canonical site origin. Must NOT end with a slash.
const SITE_URL = 'https://journalofficial.vercel.app';
const SITE_NAME = 'Journal';
const AUTHOR_SITE = 'https://mrigankabora.com';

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
} = await import(DATA_BUNDLE);

// ── 3. Load the CRA build template ───────────────────────────────────────────
//
// build/index.html contains the hashed <script> and <link> tags produced by
// webpack. We keep those intact and only mutate <head> metadata and #root.

const TEMPLATE = readFileSync(join(BUILD_DIR, 'index.html'), 'utf8');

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
function buildPage({ title, description, canonical, jsonLd, bodyHtml }) {
  let html = TEMPLATE;

  // ── <title> ─────────────────────────────────────────────────────────────────
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${e(title)}</title>`);

  // ── <meta name="description"> ───────────────────────────────────────────────
  html = html.replace(
    /<meta\s+name="description"[^>]*>/,
    `<meta name="description" content="${a(description)}" />`,
  );

  // ── Canonical + OG + JSON-LD (injected before </head>) ──────────────────────
  const headExtras = [
    `<link rel="canonical" href="${a(canonical)}" />`,
    `<meta property="og:site_name" content="${a(SITE_NAME)}" />`,
    `<meta property="og:title" content="${a(title)}" />`,
    `<meta property="og:description" content="${a(description)}" />`,
    `<meta property="og:url" content="${a(canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${a(title)}" />`,
    `<meta name="twitter:description" content="${a(description)}" />`,
    jsonLd
      ? `<script type="application/ld+json">${jsonLd}</script>`
      : null,
  ]
    .filter(Boolean)
    .join('\n    ');

  html = html.replace('</head>', `    ${headExtras}\n  </head>`);

  // ── Pre-rendered content inside #root ────────────────────────────────────────
  // React replaces #root on mount; this content is for crawlers and
  // users whose JS is slow / disabled.
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">\n${bodyHtml}\n</div>`,
  );

  return html;
}

/** Write build/<routePath>/index.html, creating dirs as needed. */
function writeRoute(routePath, html) {
  const segments = routePath.split('/').filter(Boolean);
  const dir =
    segments.length === 0
      ? BUILD_DIR
      : join(BUILD_DIR, ...segments);
  mkdirSync(dir, { recursive: true });
  const dest = join(dir, 'index.html');
  writeFileSync(dest, html, 'utf8');
  console.log(`  ✓  ${routePath || '/'}  →  ${dest.replace(ROOT, '')}`);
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
    <a href="${AUTHOR_SITE}" rel="noopener noreferrer">mrigankabora.com</a>
  </nav>
  <p>Journal · © ${new Date().getFullYear()} <a href="${AUTHOR_SITE}">${e(AUTHOR.name)}</a></p>
  <p>Explainers, news, and essays on the web and AI</p>
</footer>`;

// ── Helper: category label lookup ─────────────────────────────────────────────
const catShort = (catId) =>
  CATEGORIES.find((c) => c.id === catId)?.short ?? catId;

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: / — Homepage
// ════════════════════════════════════════════════════════════════════════════════
{
  console.log('\nGenerating homepage …');

  const featured = allExplainers.filter((exp) => exp.featured);

  const categoryItems = CATEGORIES.map((cat) => {
    const count = allExplainers.filter((exp) => exp.category === cat.id).length;
    return `
      <li>
        <a href="/topic/${cat.id}">
          <h2>${e(cat.label)}</h2>
          <span>${count} explainer${count !== 1 ? 's' : ''}</span>
          <p>${e(cat.blurb)}</p>
        </a>
      </li>`;
  }).join('');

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

  const allItems = allExplainers.map((exp) => `
      <li>
        <a href="/explained/${exp.slug}">
          <span>${e(catShort(exp.category))}</span>
          <strong>${e(exp.title)}</strong>
          <small>${exp.readingTime} min</small>
        </a>
      </li>`).join('');

  const bodyHtml = `
${NAV}
<main>
  <section aria-labelledby="hero-heading">
    <h1 id="hero-heading">Technology explained in plain English.</h1>
    <p>Every explainer is 3–5 minutes, has an interactive visual, and comes in three
    modes: ELI5, Developer, and Interview. Pick the one that fits where you are right now.</p>
  </section>

  <section aria-labelledby="topics-heading">
    <h2 id="topics-heading">Browse by topic</h2>
    <ul>${categoryItems}
    </ul>
  </section>

  <section aria-labelledby="featured-heading">
    <h2 id="featured-heading">Featured explainers</h2>
    <ul>${featuredItems}
    </ul>
  </section>

  <section aria-labelledby="all-heading">
    <h2 id="all-heading">All explainers</h2>
    <ul>${allItems}
    </ul>
  </section>
</main>
${FOOTER}`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL + '/',
    description:
      'Technology explained in plain English. Explainers, news, and essays on the web and AI.',
    author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR_SITE },
  });

  const html = buildPage({
    title: `${SITE_NAME} · Technology Explained in Plain English`,
    description:
      'Technology explained in plain English. Every explainer is 3–5 minutes with an interactive visual in ELI5, Developer, and Interview modes.',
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
  console.log(`\nGenerating ${allExplainers.length} explainer pages …`);

  // Section type → display heading for the default (simple) reading mode
  const SECTION_HEADINGS = {
    what: 'What is it?',
    analogy: 'The simple version',
    why: 'Why it matters',
    howItWorks: 'How it works',
    example: 'In practice',
    confusion: 'Common misunderstanding',
    takeaway: 'Key takeaway',
    deeperDive: 'Dive deeper',
  };

  /** Extract simple-mode text from a section's content field. */
  const extractContent = (content) => {
    if (!content) return '';
    if (typeof content === 'string') return content;
    // Object with mode keys — prefer 'simple', then first available
    return content.simple ?? Object.values(content)[0] ?? '';
  };

  /** Render one section to HTML. */
  const renderSection = (section) => {
    if (section.type === 'visual') return ''; // interactive — skip for static

    const heading = SECTION_HEADINGS[section.type];
    if (!heading) return '';

    const text = extractContent(section.content);
    if (!text) return '';

    let html = `<h2>${e(heading)}</h2><p>${e(text)}</p>`;

    if (section.type === 'deeperDive' && Array.isArray(section.links)) {
      const links = section.links
        .map(
          (l) =>
            `<li><a href="${a(l.url)}" rel="noopener noreferrer">${e(l.label)}</a></li>`,
        )
        .join('');
      html += `<ul>${links}</ul>`;
    }

    return html;
  };

  for (const explainer of allExplainers) {
    const cat = CATEGORIES.find((c) => c.id === explainer.category);
    const sections = explainer.sections.map(renderSection).filter(Boolean).join('\n    ');
    const pubDate = new Date(explainer.publishedAt + 'T00:00:00').toLocaleDateString(
      'en-US',
      { year: 'numeric', month: 'long', day: 'numeric' },
    );

    const moreInCat = allExplainers
      .filter((exp) => exp.category === explainer.category && exp.slug !== explainer.slug)
      .slice(0, 4)
      .map(
        (exp) =>
          `<li><a href="/explained/${exp.slug}">${e(exp.title)}</a></li>`,
      )
      .join('');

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

    ${sections}
  </article>

  ${
    moreInCat
      ? `<aside aria-label="More in ${e(cat?.short ?? '')}">
    <h2>More ${e(cat?.label ?? '')} explainers</h2>
    <ul>${moreInCat}</ul>
  </aside>`
      : ''
  }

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
      jsonLd,
      bodyHtml,
    });

    writeRoute(`/explained/${explainer.slug}`, html);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /topic/:categoryId — Topic index pages
// ════════════════════════════════════════════════════════════════════════════════
{
  console.log(`\nGenerating ${CATEGORIES.length} topic pages …`);

  for (const cat of CATEGORIES) {
    const explainers = allExplainers.filter((exp) => exp.category === cat.id);

    const items = explainers
      .map(
        (exp) => `
      <li>
        <article>
          <a href="/explained/${exp.slug}">
            <h2>${e(exp.title)}</h2>
            <p>${e(exp.promise)}</p>
            <small>${exp.readingTime} min read${exp.featured ? ' · Featured' : ''}</small>
          </a>
        </article>
      </li>`,
      )
      .join('');

    const bodyHtml = `
${NAV}
<main>
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Explainers</a></li>
      <li aria-current="page">${e(cat.short)}</li>
    </ol>
  </nav>

  <h1>${e(cat.label)}</h1>
  <p>${e(cat.blurb)}</p>

  <ul>${items}
  </ul>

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
  console.log(`\nGenerating blog index …`);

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
  <h1>Personal blog</h1>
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
  console.log(`\nGenerating ${blogPosts.length} blog post pages …`);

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
      jsonLd,
      bodyHtml,
    });

    writeRoute(`/blog/${post.slug}`, html);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTE: /about
// ════════════════════════════════════════════════════════════════════════════════
{
  console.log('\nGenerating /about …');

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
      <li><a href="/">Explainers</a> — Technology explained in plain English</li>
      <li><a href="/blog">Blog</a> — Essays and case studies</li>
      <li><a href="/news">News</a> — Curated engineering news reader</li>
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

// ── Cleanup temp bundle ───────────────────────────────────────────────────────
try {
  const { unlinkSync } = await import('fs');
  unlinkSync(DATA_BUNDLE);
} catch {}

console.log('\n✅ Pre-render complete.\n');
