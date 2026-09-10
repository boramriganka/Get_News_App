// Blog content index. Posts are structured data: arrays of typed blocks
// (p / h2 / h3 / quote / ul / image) so the post page can render editorial
// elements without a markdown dependency. An image block is
// { type: 'image', src, alt, caption }, with src rooted at public/. Authored content lives in ./posts/* split by
// theme; this module merges and sorts it and owns the author identity.

import colorPalettePosts from './posts/colorPalette';
import newsAppPosts from './posts/newsApp';
import engineeringPosts1 from './posts/engineering1';
import engineeringPosts2 from './posts/engineering2';
import designPosts1 from './posts/design1';
import designPosts2 from './posts/design2';
import craftPosts from './posts/craft';
import { estimateReadingTime } from '../utils/readingTime';

export const AUTHOR = {
  name: 'Mriganka Bora',
  tagline: 'Software engineer. Writing about the web, color, and craft.',
  bio: 'I am a software engineer working on large-scale web products, with years spent in Vue, React, TypeScript, and GraphQL. This site is my corner of the internet: essays on engineering and design, case studies of the things I build, and a news reader I made for my own daily reading, kept one click away.',
};

const blogPosts = [
  ...colorPalettePosts,
  ...newsAppPosts,
  ...engineeringPosts1,
  ...engineeringPosts2,
  ...designPosts1,
  ...designPosts2,
  ...craftPosts,
].sort((a, b) => b.date.localeCompare(a.date));

export const getPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug);

// Front-page taxonomy for the essays. Every post's first tag is one of these
// four, so the set covers the whole archive with nothing orphaned. Counts use
// any-tag matching so a card's number always agrees with what its tag page
// actually lists.
const ESSAY_CATEGORIES = [
  {
    tag: 'Engineering',
    label: 'Engineering Essays',
    blurb: 'Vue and React at scale, build tooling, types, and what the migrations taught.',
  },
  {
    tag: 'Design',
    label: 'Design Essays',
    blurb: 'Typography, color, layout, and accessibility, worked out from an engineer\'s desk.',
  },
  {
    tag: 'Craft',
    label: 'Craft and Practice',
    blurb: 'Focus, habits, reading systems, and the working practice underneath the code.',
  },
  {
    tag: 'Case Study',
    label: 'Case Files',
    blurb: 'Real builds from this site, with the decisions and the trade-offs left in.',
  },
];

export const postsByTag = (tag) =>
  blogPosts.filter((p) => p.tags.some((t) => t.toLowerCase() === tag.toLowerCase()));

export const tagPath = (tag) => `/blog/tag/${encodeURIComponent(tag.toLowerCase())}`;

export const essayCategories = () =>
  ESSAY_CATEGORIES.map((c) => ({
    ...c,
    count: postsByTag(c.tag).length,
    to: tagPath(c.tag),
  }));

// Blocks carry either `text` (p/h2/h3/quote) or `items` (ul); image blocks
// carry neither and contribute no words to the estimate
export const postReadingTime = (post) =>
  estimateReadingTime(
    post.content.map((b) => b.text || (b.items || []).join(' ')).join(' ')
  );

export const formatPostDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

export default blogPosts;
