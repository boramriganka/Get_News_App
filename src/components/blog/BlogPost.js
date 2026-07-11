import React, { useEffect, useState, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import blogPosts, { AUTHOR, getPostBySlug, formatPostDate, postReadingTime } from '../../data/blogPosts';
import RelatedPosts from './RelatedPosts';
import { usePageMeta } from '../../hooks/usePageMeta';

export const headingId = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ProgressBar = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  height: 2px;
  background: ${({ theme }) => theme.accent};
  z-index: 500;
  pointer-events: none;
  will-change: width;
`;

const BackToTop = styled.button.withConfig({
  shouldForwardProp: (p) => !['$visible'].includes(p),
})`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
  transition: opacity 0.2s, color 0.2s, border-color 0.2s;
  z-index: 100;

  &:hover {
    color: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Layout = styled.div`
  max-width: 720px;
  margin: 0 auto;
  padding: 3.5rem 1.5rem 2rem;

  @media (min-width: 1240px) {
    max-width: 1060px;
    display: grid;
    grid-template-columns: 240px minmax(0, 720px);
    gap: 5rem;
    align-items: start;
  }
`;

const PageContainer = styled.article`
  min-width: 0;
`;

const TocAside = styled.aside`
  display: none;

  @media (min-width: 1240px) {
    display: block;
    position: sticky;
    top: 110px;
    padding-top: 8.5rem;
  }
`;

const TocLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 1.25rem;
`;

const TocLink = styled.a.withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  display: block;
  font-size: 0.88rem;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  line-height: 1.45;
  padding: 0.4rem 0 0.4rem 1rem;
  border-left: 2px solid
    ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  color: ${({ theme, $active }) => ($active ? theme.accent : theme.textSecondary)};
  transition: border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.accent};
    border-left-color: ${({ theme }) => theme.accent};
  }
`;

const BackLink = styled(Link)`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Kicker = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.4rem 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin: 3.5rem 0 1.75rem;

  a {
    color: ${({ theme }) => theme.accent};
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.7;
    }
  }

  span {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const Title = styled.h1`
  font-size: clamp(2.4rem, 5.5vw, 4.4rem);
  font-weight: 460;
  line-height: 1.03;
  letter-spacing: -0.028em;
  margin-bottom: 1.75rem;
`;

const Lede = styled.p`
  font-family: var(--font-read);
  font-style: italic;
  font-size: 1.4rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2.5rem;
  max-width: 56ch;
`;

const Rule = styled.hr`
  border: none;
  height: 2px;
  width: 64px;
  background: ${({ theme }) => theme.accent};
  margin: 0 0 3.5rem;
`;

const Body = styled.div`
  font-family: var(--font-read);

  p {
    font-size: 1.22rem;
    line-height: 1.72;
    margin-bottom: 1.75rem;
    color: ${({ theme }) => theme.text};
    max-width: 66ch;
  }

  /* Editorial drop cap on the opening paragraph */
  > p:first-child::first-letter {
    font-family: var(--font-serif);
    font-size: 4.6em;
    font-weight: 460;
    float: left;
    line-height: 0.76;
    padding: 0.08em 0.14em 0 0;
    color: ${({ theme }) => theme.accent};
  }

  h2 {
    font-size: 1.85rem;
    font-weight: 500;
    margin: 3.25rem 0 1.25rem;
    scroll-margin-top: 100px;
  }

  h3 {
    font-size: 1.35rem;
    font-weight: 500;
    margin: 2.5rem 0 1rem;
  }

  ul {
    list-style: none;
    margin: 0 0 1.75rem;
    max-width: 64ch;
  }

  li {
    font-size: 1.15rem;
    line-height: 1.65;
    padding: 0.65rem 0 0.65rem 1.5rem;
    position: relative;
    border-bottom: 1px solid ${({ theme }) => theme.border};

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 1.35rem;
      width: 6px;
      height: 6px;
      background: ${({ theme }) => theme.accent};
    }
  }

  blockquote {
    font-family: var(--font-serif);
    font-size: 1.7rem;
    font-weight: 460;
    font-style: italic;
    line-height: 1.35;
    letter-spacing: -0.015em;
    border-left: 2px solid ${({ theme }) => theme.accent};
    padding: 0.5rem 0 0.5rem 1.75rem;
    margin: 3rem 0;
    max-width: 60ch;
  }
`;

const AuthorCard = styled.div`
  margin-top: 4.5rem;
  padding-top: 2.5rem;
  border-top: 2px solid ${({ theme }) => theme.text};
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
`;

const AuthorMonogram = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.body};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-serif);
  font-size: 1.6rem;
  font-weight: 500;
`;

const AuthorBlurb = styled.div`
  h4 {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 0.6rem;
  }

  p {
    font-family: var(--font-read);
    font-size: 1rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.textSecondary};
    max-width: 56ch;
  }
`;

const PostNav = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px solid ${({ theme }) => theme.border};

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const PostNavLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$align'].includes(prop),
})`
  text-align: ${({ $align }) => $align};

  small {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 0.6rem;
  }

  strong {
    font-family: var(--font-serif);
    font-size: 1.15rem;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -0.015em;
    transition: color 0.2s;
  }

  &:hover strong {
    color: ${({ theme }) => theme.accent};
  }
`;

const BlogNewsletterBox = styled.div`
  margin-top: 2.5rem;
  padding: 1.5rem;
  background: ${({ theme }) => theme.paperSoft};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  text-align: center;

  h4 {
    font-family: var(--font-serif);
    font-size: 1.25rem;
    font-weight: 500;
    color: ${({ theme }) => theme.ink};
    margin: 0 0 0.4rem;
  }
  p {
    font-family: var(--font-read);
    font-size: 0.9rem;
    color: ${({ theme }) => theme.textMuted};
    margin: 0 0 0.75rem;
    line-height: 1.55;
  }
`;

const BlogRssLinks = styled.div`
  display: flex;
  justify-content: center;
  gap: 1rem;
`;

const BlogRssLink = styled.a`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.textSecondary};
  border-bottom: 1px solid currentColor;
  padding-bottom: 1px;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const NotFound = styled.div`
  text-align: center;
  padding: 6rem 0;
  grid-column: 1 / -1;

  p {
    font-size: 1.5rem;
    opacity: 0.5;
    font-family: var(--font-serif);
    font-style: italic;
    margin-bottom: 2rem;
  }
`;

const renderBlock = (block, i) => {
  switch (block.type) {
    case 'h2':
      return <h2 key={i} id={headingId(block.text)}>{block.text}</h2>;
    case 'h3':
      return <h3 key={i}>{block.text}</h3>;
    case 'quote':
      return <blockquote key={i}>{block.text}</blockquote>;
    case 'ul':
      return (
        <ul key={i}>
          {block.items.map((item, j) => <li key={j}>{item}</li>)}
        </ul>
      );
    default:
      return <p key={i}>{block.text}</p>;
  }
};

const BlogPost = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  const [activeHeading, setActiveHeading] = useState('');
  const [showTop, setShowTop] = useState(false);
  const progressRef = useRef(null);

  const headings = post
    ? post.content.filter((b) => b.type === 'h2').map((b) => b.text)
    : [];

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://journalofficial.com';
  usePageMeta(post ? {
    title: `${post.title} — Mriganka Bora`,
    description: post.excerpt,
    canonical: `${origin}/blog/${slug}`,
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        author: { '@type': 'Person', name: AUTHOR.name },
        datePublished: post.date,
        dateModified: post.updatedAt || post.date,
        publisher: { '@type': 'Organization', name: 'Journal' },
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${origin}/blog/${slug}` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Blog', item: `${origin}/blog` },
          { '@type': 'ListItem', position: 2, name: post.title, item: `${origin}/blog/${slug}` },
        ],
      },
    ],
  } : {});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Reading progress bar — rAF-throttled, width written straight to the DOM so
  // scrolling doesn't re-render the whole post each frame (fixes scroll jank).
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
      if (progressRef.current) progressRef.current.style.width = `${pct}%`;
      const shouldShow = window.scrollY > 300;
      setShowTop((prev) => (prev === shouldShow ? prev : shouldShow));
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = useCallback(() => window.scrollTo({ top: 0, behavior: 'smooth' }), []);

  // Highlight the section currently in view in the table of contents
  useEffect(() => {
    if (!post || typeof IntersectionObserver === 'undefined') return;
    const els = post.content
      .filter((b) => b.type === 'h2')
      .map((b) => document.getElementById(headingId(b.text)))
      .filter(Boolean);
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveHeading(entry.target.id);
        });
      },
      { rootMargin: '-100px 0px -60% 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [post, slug]);

  if (!post) {
    return (
      <Layout>
        <NotFound>
          <p>This essay does not exist, or has wandered off.</p>
          <BackLink to="/blog">Back to the index</BackLink>
        </NotFound>
      </Layout>
    );
  }

  const index = blogPosts.findIndex((p) => p.slug === slug);
  const prevPost = blogPosts[index + 1];
  const nextPost = blogPosts[index - 1];

  return (
    <>
      <ProgressBar ref={progressRef} style={{ width: '0%' }} aria-hidden="true" />
      <BackToTop $visible={showTop} onClick={scrollToTop} aria-label="Back to top">↑</BackToTop>
      <Layout>
        <TocAside>
          {headings.length > 0 && (
            <nav aria-label="Table of contents">
              <TocLabel>On this page</TocLabel>
              {headings.map((text) => {
                const id = headingId(text);
                return (
                  <TocLink key={id} href={`#${id}`} $active={activeHeading === id}>
                    {text}
                  </TocLink>
                );
              })}
            </nav>
          )}
        </TocAside>

        <PageContainer>
          <BackLink to="/blog">Back to the index</BackLink>

          <Kicker>
            {post.tags.map((tag) => (
              <Link key={tag} to={`/blog/tag/${encodeURIComponent(tag.toLowerCase())}`}>
                {tag}
              </Link>
            ))}
            <span>{formatPostDate(post.date)}</span>
            <span>{postReadingTime(post)} min read</span>
          </Kicker>

          <Title>{post.title}</Title>
          <Lede>{post.excerpt}</Lede>
          <Rule />

          <Body>{post.content.map(renderBlock)}</Body>

          <AuthorCard>
            <AuthorMonogram>{AUTHOR.name.charAt(0)}</AuthorMonogram>
            <AuthorBlurb>
              <h4>{AUTHOR.name}</h4>
              <p>{AUTHOR.bio}</p>
            </AuthorBlurb>
          </AuthorCard>

          <PostNav>
            {prevPost ? (
              <PostNavLink to={`/blog/${prevPost.slug}`} $align="left">
                <small>Older</small>
                <strong>{prevPost.title}</strong>
              </PostNavLink>
            ) : <span />}
            {nextPost ? (
              <PostNavLink to={`/blog/${nextPost.slug}`} $align="right">
                <small>Newer</small>
                <strong>{nextPost.title}</strong>
              </PostNavLink>
            ) : <span />}
          </PostNav>

          <RelatedPosts currentPost={post} />

          <BlogNewsletterBox aria-label="Stay updated">
            <h4>Enjoyed this essay?</h4>
            <p>New essays on software engineering and technology.</p>
            <BlogRssLinks>
              <BlogRssLink href="/rss.xml" type="application/rss+xml">RSS feed</BlogRssLink>
              <BlogRssLink href="/atom.xml" type="application/atom+xml">Atom feed</BlogRssLink>
            </BlogRssLinks>
          </BlogNewsletterBox>
        </PageContainer>
      </Layout>
    </>
  );
};

export default BlogPost;
