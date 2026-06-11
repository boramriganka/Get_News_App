import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import blogPosts, { AUTHOR, getPostBySlug, formatPostDate } from '../../data/blogPosts';
import { estimateReadingTime } from '../../utils/readingTime';
import RelatedPosts from './RelatedPosts';

export const headingId = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ProgressBar = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$progress'].includes(prop),
})`
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  width: ${({ $progress }) => $progress}%;
  background: ${({ theme }) => theme.accent};
  z-index: 2001;
  transition: width 0.1s linear;
`;

const Layout = styled.div`
  max-width: 760px;
  margin: 0 auto;
  padding: 3rem 1.5rem 2rem;

  @media (min-width: 1240px) {
    max-width: 1080px;
    display: grid;
    grid-template-columns: 240px minmax(0, 760px);
    gap: 4rem;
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
    padding-top: 7.5rem;
  }
`;

const TocLabel = styled.p`
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 1.25rem;
`;

const TocLink = styled.a.withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  display: block;
  font-size: 0.9rem;
  font-weight: ${({ $active }) => ($active ? 800 : 500)};
  line-height: 1.5;
  padding: 0.4rem 0 0.4rem 1rem;
  border-left: 2px solid
    ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  color: ${({ theme, $active }) => ($active ? theme.text : theme.textSecondary)};
  transition: all 0.2s;

  &:hover {
    color: ${({ theme }) => theme.text};
    border-left-color: ${({ theme }) => theme.accent};
  }
`;

const BackLink = styled(Link)`
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.accent};
  margin: 3rem 0 1.5rem;

  span.dot {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: ${({ theme }) => theme.textSecondary};
    opacity: 0.4;
  }

  span.muted {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const Title = styled.h1`
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  margin-bottom: 1.5rem;
`;

const Lede = styled.p`
  font-size: 1.35rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 500;
  margin-bottom: 3rem;
`;

const CoverBanner = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$cover'].includes(prop),
})`
  background: ${({ $cover }) => $cover};
  aspect-ratio: 21 / 9;
  border-radius: 2px;
  margin-bottom: 3.5rem;
  display: flex;
  align-items: flex-end;
  padding: 2rem;

  span {
    font-family: var(--font-serif);
    font-size: 6rem;
    font-weight: 900;
    color: rgba(255, 255, 255, 0.18);
    line-height: 1;
    letter-spacing: -0.04em;
  }
`;

const Body = styled.div`
  p {
    font-size: 1.15rem;
    line-height: 1.8;
    margin-bottom: 1.75rem;
    color: ${({ theme }) => theme.text};
    max-width: 68ch;
  }

  /* Editorial drop cap on the opening paragraph */
  > p:first-child::first-letter {
    font-family: var(--font-serif);
    font-size: 4.4em;
    font-weight: 900;
    float: left;
    line-height: 0.78;
    padding: 0.06em 0.12em 0 0;
    color: ${({ theme }) => theme.accent};
  }

  h2 {
    font-size: 1.9rem;
    margin: 3rem 0 1.25rem;
    scroll-margin-top: 100px;
  }

  blockquote {
    font-family: var(--font-serif);
    font-size: 1.6rem;
    font-weight: 700;
    font-style: italic;
    line-height: 1.4;
    letter-spacing: -0.01em;
    border-left: 4px solid ${({ theme }) => theme.accent};
    padding: 0.5rem 0 0.5rem 1.75rem;
    margin: 3rem 0;
  }
`;

const AuthorCard = styled.div`
  margin-top: 4rem;
  padding-top: 2.5rem;
  border-top: 2px solid ${({ theme }) => theme.text};
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
`;

const AuthorMonogram = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.body};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-serif);
  font-size: 1.75rem;
  font-weight: 900;
`;

const AuthorBlurb = styled.div`
  h4 {
    font-family: var(--font-sans);
    font-size: 1rem;
    font-weight: 800;
    margin-bottom: 0.5rem;
  }

  p {
    font-size: 0.95rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.textSecondary};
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
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 0.5rem;
  }

  strong {
    font-family: var(--font-serif);
    font-size: 1.2rem;
    font-weight: 900;
    line-height: 1.2;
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
    opacity: 0.4;
    font-family: var(--font-serif);
    font-style: italic;
    margin-bottom: 2rem;
  }
`;

const BlogPost = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  const [progress, setProgress] = useState(0);
  const [activeHeading, setActiveHeading] = useState('');

  const headings = post
    ? post.content.filter((b) => b.type === 'h2').map((b) => b.text)
    : [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
          <p>This post does not exist, or has wandered off.</p>
          <BackLink to="/">← Back to the blog</BackLink>
        </NotFound>
      </Layout>
    );
  }

  const index = blogPosts.findIndex((p) => p.slug === slug);
  const prevPost = blogPosts[index + 1];
  const nextPost = blogPosts[index - 1];
  const readingTime = estimateReadingTime(post.content.map((b) => b.text).join(' '));

  return (
    <>
      <ProgressBar $progress={progress} />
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
        <BackLink to="/">← All writing</BackLink>

        <Meta>
          {post.tags.map((tag, i) => (
            <React.Fragment key={tag}>
              {i > 0 && <span className="dot" />}
              <Link to={`/blog/tag/${encodeURIComponent(tag.toLowerCase())}`}>{tag}</Link>
            </React.Fragment>
          ))}
          <span className="dot" />
          <span className="muted">{formatPostDate(post.date)}</span>
          <span className="dot" />
          <span className="muted">{readingTime} min read</span>
        </Meta>

        <Title>{post.title}</Title>
        <Lede>{post.excerpt}</Lede>

        <CoverBanner $cover={post.cover}>
          <span>{post.title.charAt(0)}</span>
        </CoverBanner>

        <Body>
          {post.content.map((block, i) => {
            if (block.type === 'h2') return <h2 key={i} id={headingId(block.text)}>{block.text}</h2>;
            if (block.type === 'quote') return <blockquote key={i}>{block.text}</blockquote>;
            return <p key={i}>{block.text}</p>;
          })}
        </Body>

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
              <small>← Older</small>
              <strong>{prevPost.title}</strong>
            </PostNavLink>
          ) : <span />}
          {nextPost ? (
            <PostNavLink to={`/blog/${nextPost.slug}`} $align="right">
              <small>Newer →</small>
              <strong>{nextPost.title}</strong>
            </PostNavLink>
          ) : <span />}
        </PostNav>

        <RelatedPosts currentPost={post} />
        </PageContainer>
      </Layout>
    </>
  );
};

export default BlogPost;
