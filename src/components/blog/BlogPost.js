import React, { useEffect, useState, useCallback } from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import blogPosts, { AUTHOR, getPostBySlug, formatPostDate, postReadingTime } from '../../data/blogPosts';
import { parseInline } from '../../utils/richText';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Wrap, Lead } from '../ui/editorial';
import RelatedPosts from './RelatedPosts';

export const headingId = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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

  /* on a phone it would sit on top of the text */
  @media (max-width: 700px) { display: none; }

  &:hover {
    color: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Layout = styled(Wrap)`
  padding-block: clamp(32px, 4vw, 64px);
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 9fr);
  gap: clamp(24px, 4vw, 72px);
  border-top: 1px solid ${({ theme }) => theme.text};
  padding-top: clamp(24px, 3vw, 44px);

  @media (max-width: 1000px) { grid-template-columns: minmax(0, 1fr); }
`;

const PageContainer = styled.div`
  min-width: 0;
`;

const TocAside = styled.aside`
  @media (max-width: 1000px) { display: none; }

  nav {
    position: sticky;
    top: 96px;
  }
`;

const TocLabel = styled.p`
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  font-weight: 500;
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
  border-left: 1px solid
    ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  color: ${({ theme, $active }) => ($active ? theme.text : theme.textSecondary)};
  transition: all 0.2s;

  &:hover {
    color: ${({ theme }) => theme.text};
    border-left-color: ${({ theme }) => theme.accent};
  }
`;

const BackLink = styled(Link)`
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Kicker = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  font: 420 15px/1.5 var(--font-sans);
  color: ${({ theme }) => theme.textSecondary};

  a {
    color: ${({ theme }) => theme.text};
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
  }
`;

const Title = styled.h1`
  font-size: clamp(36px, 5.6vw, 96px);
  font-weight: 420;
  line-height: 0.95;
  letter-spacing: -0.035em;
  max-width: 18ch;
  margin: 16px 0 clamp(18px, 2.4vw, 34px) -0.03em;
`;

const Body = styled.div`
  font-family: var(--font-read);

  p {
    font-size: clamp(18px, 1.35vw, 21px);
    line-height: 1.6;
    margin-bottom: 1.75rem;
    color: ${({ theme }) => theme.text};
    max-width: 66ch;
  }

  p a { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.16em; }
  code { font: 0.86em/1.4 var(--font-mono); overflow-wrap: anywhere; }
  pre { max-width: 66ch; margin-bottom: 1.75rem; padding: 16px 18px; overflow-x: auto; background: ${({ theme }) => theme.surface}; }
  pre code { font-size: clamp(14px, 1.05vw, 16px); line-height: 1.6; overflow-wrap: normal; }

  h2 {
    font-size: clamp(28px, 3vw, 46px);
    font-weight: 420;
    margin: 3.25rem 0 1.25rem;
    scroll-margin-top: 100px;
  }

  h3 {
    font-size: clamp(23px, 2vw, 30px);
    font-weight: 400;
    margin: 2.5rem 0 1rem;
  }

  ul {
    list-style: none;
    margin: 0 0 1.75rem;
    max-width: 64ch;
  }

  li {
    font-size: clamp(18px, 1.3vw, 20px);
    line-height: 1.55;
    padding: 12px 0;
    border-top: 1px solid ${({ theme }) => theme.border};
  }

  blockquote {
    font-size: clamp(28px, 3.4vw, 54px);
    font-weight: 420;
    line-height: 1.12;
    letter-spacing: -0.025em;
    color: ${({ theme }) => theme.accent};
    margin: clamp(32px, 4vw, 60px) 0;
    max-width: 24ch;
    text-wrap: balance;
  }
`;

const AuthorCard = styled.div`
  margin-top: 4.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid ${({ theme }) => theme.text};
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
`;

const AuthorBlurb = styled.div`
  h2 {
    letter-spacing: 0;
    font-family: var(--font-sans);
    font-size: 0.875rem;
    font-weight: 500;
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
    font-family: var(--font-sans);
    font-size: 0.8125rem;
    font-weight: 500;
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

const inline = (text) => parseInline(text).map((t, i) => {
  if (t.code) return <code key={i}>{t.code}</code>;
  return t.href ? <Link key={i} to={t.href}>{t.text}</Link> : t.text;
});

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
    case 'code':
      return <pre key={i} tabIndex={0}><code>{block.text}</code></pre>;
    default:
      return <p key={i}>{inline(block.text)}</p>;
  }
};

const BlogPost = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  const [activeHeading, setActiveHeading] = useState('');
  const [showTop, setShowTop] = useState(false);

  useDocumentTitle(post ? post.title : null);

  const headings = post
    ? post.content.filter((b) => b.type === 'h2').map((b) => b.text)
    : [];

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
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
      <BackToTop $visible={showTop} onClick={scrollToTop} aria-label="Back to top">↑</BackToTop>
      <Layout as="article">
        <Kicker>
          {post.tags.map((tag) => (
            <Link key={tag} to={`/blog/tag/${encodeURIComponent(tag.toLowerCase())}`}>
              {tag}
            </Link>
          ))}
          <span>{formatPostDate(post.date)}</span>
          <span>{postReadingTime(post)} min</span>
        </Kicker>
        <Title>{post.title}</Title>
        <Lead style={{ maxWidth: '48ch', marginBottom: 'clamp(28px, 4vw, 56px)' }}>{post.excerpt}</Lead>

        <Columns>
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
          <Body>{post.content.map(renderBlock)}</Body>

          <AuthorCard>
            <AuthorBlurb>
              <h2>{AUTHOR.name}</h2>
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
        </PageContainer>
        </Columns>
      </Layout>
    </>
  );
};

export default BlogPost;
