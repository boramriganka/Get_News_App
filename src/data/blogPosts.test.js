import allExplainers from '../explainers';
import { parseInline } from '../utils/richText';
import blogPosts from './blogPosts';

it('every link in a post leads somewhere', () => {
  const there = new Set(['/news', ...blogPosts.map((p) => `/blog/${p.slug}`), ...allExplainers.map((e) => `/explained/${e.slug}`)]);
  blogPosts.forEach((post) => post.content.filter((b) => b.type === 'p').flatMap((b) => parseInline(b.text)).filter((t) => t.href)
    .forEach((t) => expect([post.slug, t.href, there.has(t.href)]).toEqual([post.slug, t.href, true])));
});

it('posts stay short, and none is empty', () => {
  blogPosts.forEach((x) => {
    const words = x.content.flatMap((b) => [b.text || '', ...(b.items || [])]).join(' ').split(/\s+/).length;
    expect([x.slug, words >= 120 && words <= 380]).toEqual([x.slug, true]);
  });
});

it('the posts about CustomColors keep their addresses', () => {
  ['custom-color-palette-a-local-first-color-tool', 'every-line-of-color-math-is-chroma-js', 'the-jss-keyframes-bug-that-changed-how-i-ship-animation', 'designing-a-bento-grid-that-demos-itself', 'same-tool-two-devices-designing-the-split']
    .forEach((s) => expect(blogPosts.some((p) => p.slug === s)).toBe(true));
});
