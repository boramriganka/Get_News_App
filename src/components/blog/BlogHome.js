import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import blogPosts, { AUTHOR, formatPostDate } from '../../data/blogPosts';
import { estimateReadingTime } from '../../utils/readingTime';
import useScrollReveal from '../../hooks/useScrollReveal';

const PageContainer = styled.div`
  padding: 2rem 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
`;

const Hero = styled.section`
  padding: 4rem 0 5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 4rem;
`;

const Kicker = styled.p`
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1.5rem;
`;

const HeroTitle = styled.h1`
  font-size: clamp(3rem, 9vw, 6.5rem);
  line-height: 1;
  letter-spacing: -0.04em;
  margin: 0 0 2rem;
  max-width: 18ch;
  will-change: transform, opacity;

  .kinetic-word {
    display: inline-block;
    white-space: nowrap;
    margin-right: 0.25em;
  }
`;

// Oversized name animates in letter by letter (kinetic type, a recurring
// Awwwards pattern). Words wrap as units so the stagger never breaks a word.
const KineticName = ({ text }) => {
  let letterIndex = 0;
  return text.split(' ').map((word, w) => (
    <span className="kinetic-word" key={w}>
      {word.split('').map((char, c) => (
        <span
          className="kinetic-letter"
          key={c}
          style={{ animationDelay: `${letterIndex++ * 45}ms` }}
        >
          {char}
        </span>
      ))}
    </span>
  ));
};

const HeroBio = styled.p`
  font-size: 1.2rem;
  line-height: 1.7;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 60ch;
  font-weight: 500;
`;

const SectionLabel = styled.h2`
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2.5rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 3rem 2rem;

  @media (max-width: 768px) {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
  }
`;

const PostCard = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$variant'].includes(prop),
})`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  &:hover .post-cover {
    transform: scale(1.03);
  }

  &:hover h3 {
    color: ${({ theme }) => theme.accent};
  }

  ${({ $variant, theme }) => $variant === 'hero' && `
    grid-column: span 12;
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 3rem;
    align-items: flex-start;
    border-bottom: 2px solid ${theme.text};
    padding-bottom: 3.5rem;
    margin-bottom: 1.5rem;

    @media (max-width: 968px) {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
  `}

  ${({ $variant }) => $variant === 'featured' && `
    grid-column: span 6;
    @media (max-width: 768px) {
      grid-column: span 12;
    }
  `}

  ${({ $variant }) => $variant === 'compact' && `
    grid-column: span 4;
    @media (max-width: 1024px) {
      grid-column: span 6;
    }
    @media (max-width: 768px) {
      grid-column: span 12;
    }
  `}
`;

const CoverWrap = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$variant'].includes(prop),
})`
  overflow: hidden;
  border-radius: 2px;
  aspect-ratio: 16 / 10;

  ${({ $variant }) => $variant === 'hero' && `
    grid-column: span 8;
    aspect-ratio: 3 / 2;
    @media (max-width: 1280px) {
      aspect-ratio: 16 / 9;
    }
  `}
`;

const Cover = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$cover'].includes(prop),
})`
  width: 100%;
  height: 100%;
  background: ${({ $cover }) => $cover};
  display: flex;
  align-items: flex-end;
  padding: 1.5rem;
  transition: transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);

  span {
    font-family: var(--font-serif);
    font-size: 4rem;
    font-weight: 900;
    color: rgba(255, 255, 255, 0.18);
    line-height: 1;
    letter-spacing: -0.04em;
  }
`;

const Content = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$variant'].includes(prop),
})`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  ${({ $variant }) => $variant === 'hero' && `
    grid-column: span 4;
    padding-top: 0.5rem;
  `}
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

const PostTitle = styled.h3.withConfig({
  shouldForwardProp: (prop) => !['$variant'].includes(prop),
})`
  font-size: ${({ $variant }) =>
    $variant === 'hero' ? 'clamp(2.5rem, 4vw, 3.5rem)' :
    $variant === 'featured' ? '1.75rem' : '1.35rem'};
  color: ${({ theme }) => theme.text};
  margin: 0;
  line-height: 1.1;
  font-weight: 900;
  transition: color 0.2s;
`;

const Excerpt = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.7;
`;

const postReadingTime = (post) =>
  estimateReadingTime(post.content.map((b) => b.text).join(' '));

const coverInitial = (post) => post.title.charAt(0);

const BlogHome = () => {
  const [featured, ...rest] = blogPosts;
  const gridRef = useScrollReveal();
  const heroRef = useRef(null);

  // Hero gently recedes as you scroll into the post grid
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const hero = heroRef.current;
        if (!hero) return;
        const y = Math.min(window.scrollY, 600);
        hero.style.transform = `translateY(${y * 0.18}px)`;
        hero.style.opacity = `${1 - y / 900}`;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <PageContainer>
      <Hero ref={heroRef}>
        <Kicker>{AUTHOR.tagline}</Kicker>
        <HeroTitle aria-label={AUTHOR.name}>
          <KineticName text={AUTHOR.name} />
        </HeroTitle>
        <HeroBio>{AUTHOR.bio}</HeroBio>
      </Hero>

      <SectionLabel>Latest Writing</SectionLabel>
      <Grid ref={gridRef}>
        <PostCard to={`/blog/${featured.slug}`} $variant="hero">
          <CoverWrap $variant="hero">
            <Cover className="post-cover" $cover={featured.cover}>
              <span>{coverInitial(featured)}</span>
            </Cover>
          </CoverWrap>
          <Content $variant="hero">
            <Meta>
              <span>{featured.tags[0]}</span>
              <span className="dot" />
              <span className="muted">{formatPostDate(featured.date)}</span>
              <span className="dot" />
              <span className="muted">{postReadingTime(featured)} min read</span>
            </Meta>
            <PostTitle $variant="hero">{featured.title}</PostTitle>
            <Excerpt>{featured.excerpt}</Excerpt>
          </Content>
        </PostCard>

        {rest.map((post, index) => {
          const variant = index < 2 ? 'featured' : 'compact';
          return (
            <PostCard key={post.slug} to={`/blog/${post.slug}`} $variant={variant}>
              <CoverWrap $variant={variant}>
                <Cover className="post-cover" $cover={post.cover}>
                  <span>{coverInitial(post)}</span>
                </Cover>
              </CoverWrap>
              <Content $variant={variant}>
                <Meta>
                  <span>{post.tags[0]}</span>
                  <span className="dot" />
                  <span className="muted">{formatPostDate(post.date)}</span>
                </Meta>
                <PostTitle $variant={variant}>{post.title}</PostTitle>
                {variant === 'featured' && <Excerpt>{post.excerpt}</Excerpt>}
              </Content>
            </PostCard>
          );
        })}
      </Grid>
    </PageContainer>
  );
};

export default BlogHome;
