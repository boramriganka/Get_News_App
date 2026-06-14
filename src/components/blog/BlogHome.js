import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import blogPosts, { AUTHOR, formatPostDate, postReadingTime } from '../../data/blogPosts';
import useScrollReveal from '../../hooks/useScrollReveal';

const PageContainer = styled.div`
  padding: 0 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Hero = styled.section`
  padding: 6rem 0 4.5rem;

  @media (max-width: 700px) {
    padding: 4rem 0 3rem;
  }
`;

const HeroLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 2rem;

  span {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const HeroTitle = styled.h1`
  font-size: clamp(2.8rem, 7vw, 6.5rem);
  font-weight: 460;
  line-height: 1.02;
  letter-spacing: -0.03em;
  margin: 0 0 2.5rem;
  max-width: 16ch;

  em {
    font-style: italic;
    color: ${({ theme }) => theme.accent};
  }

  .kinetic-word {
    display: inline-block;
    white-space: nowrap;
    margin-right: 0.24em;
  }
`;

const HeroBio = styled.p`
  font-family: var(--font-read);
  font-size: 1.25rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 52ch;
`;

// Full-bleed topic ticker, broken out of the centered container
const Marquee = styled.div`
  width: 100vw;
  margin-left: calc(50% - 50vw);
  border-top: 1px solid ${({ theme }) => theme.border};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  overflow: hidden;
  padding: 0.85rem 0;
  white-space: nowrap;

  .track {
    display: inline-block;
    animation: marquee-scroll 40s linear infinite;
  }

  @keyframes marquee-scroll {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }

  span {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    padding: 0 1.4rem;
  }

  i {
    font-style: normal;
    color: ${({ theme }) => theme.accent};
  }

  @media (prefers-reduced-motion: reduce) {
    .track { animation: none; }
  }
`;

const Featured = styled(Link)`
  display: block;
  background: ${({ theme }) => theme.surface};
  margin: 4.5rem 0;
  padding: 3.5rem 3rem;
  border: 1px solid ${({ theme }) => theme.border};
  transition: border-color 0.3s;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }

  &:hover h2 {
    color: ${({ theme }) => theme.accent};
  }

  @media (max-width: 700px) {
    padding: 2rem 1.5rem;
    margin: 3rem 0;
  }
`;

const FeaturedKicker = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1.5rem;

  span {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const FeaturedTitle = styled.h2`
  font-size: clamp(2rem, 4.5vw, 3.6rem);
  font-weight: 480;
  letter-spacing: -0.025em;
  line-height: 1.05;
  max-width: 22ch;
  margin-bottom: 1.5rem;
  transition: color 0.25s;
`;

const FeaturedExcerpt = styled.p`
  font-family: var(--font-read);
  font-size: 1.15rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 58ch;
  margin-bottom: 2rem;
`;

const FeaturedCta = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text};
  border-bottom: 1px solid ${({ theme }) => theme.accent};
  padding-bottom: 3px;
`;

const IndexHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 1.25rem;
  border-bottom: 2px solid ${({ theme }) => theme.text};

  h2 {
    font-size: clamp(1.6rem, 3vw, 2.4rem);
    font-weight: 500;
    letter-spacing: -0.02em;
  }

  span {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const IndexList = styled.div`
  margin-bottom: 4rem;
`;

const Row = styled(Link)`
  display: grid;
  grid-template-columns: 4rem 1fr auto;
  align-items: baseline;
  gap: 2rem;
  padding: 1.6rem 0.5rem 1.6rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  transition: padding-left 0.3s cubic-bezier(0.165, 0.84, 0.44, 1), background 0.3s;

  &:hover {
    padding-left: 1rem;
    background: ${({ theme }) => theme.surface};
  }

  &:hover h3 {
    color: ${({ theme }) => theme.accent};
  }

  @media (max-width: 800px) {
    grid-template-columns: 2.6rem 1fr;
    gap: 1rem;
    padding: 1.25rem 0.25rem 1.25rem 0;
  }
`;

const RowNumber = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.textSecondary};
`;

const RowBody = styled.div`
  min-width: 0;
`;

const RowTitle = styled.h3`
  font-size: clamp(1.3rem, 2.4vw, 1.9rem);
  font-weight: 480;
  letter-spacing: -0.02em;
  line-height: 1.12;
  transition: color 0.25s;
`;

const RowExcerpt = styled.p`
  font-family: var(--font-read);
  font-size: 1rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 0.5rem;
  max-width: 64ch;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media (max-width: 800px) {
    display: none;
  }
`;

const RowMeta = styled.div`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  text-align: right;
  white-space: nowrap;

  b {
    font-weight: 500;
    color: ${({ theme }) => theme.accent};
    display: block;
    margin-bottom: 0.35rem;
  }

  @media (max-width: 800px) {
    grid-column: 2;
    text-align: left;
    margin-top: 0.6rem;

    b {
      display: inline;
      margin-right: 0.75rem;
    }
  }
`;

const MARQUEE_TOPICS = [
  'Color Systems', 'Vue at Scale', 'Typography', 'React Patterns',
  'WCAG Contrast', 'Build Tools', 'Case Studies', 'Design Tokens',
  'Microinteractions', 'GraphQL', 'Side Projects', 'Reading Systems',
];

const KineticTitle = () => {
  // Words wrap as units so the letter stagger never breaks a word
  const renderWords = (text, startIndex, em = false) => {
    let i = startIndex;
    const words = text.split(' ').map((word, w) => (
      <span className="kinetic-word" key={`${em}-${w}`}>
        {word.split('').map((char, c) => (
          <span className="kinetic-letter" key={c} style={{ animationDelay: `${i++ * 16}ms` }}>
            {char}
          </span>
        ))}
      </span>
    ));
    return { words, next: i };
  };

  const first = renderWords('Build things,', 0);
  const second = renderWords('write them down.', first.next, true);

  return (
    <>
      {first.words}
      <em>{second.words}</em>
    </>
  );
};

const fmt3 = (n) => String(n).padStart(3, '0');

const BlogHome = () => {
  const [latest, ...rest] = blogPosts;
  const listRef = useScrollReveal();
  const tickerItems = [...MARQUEE_TOPICS, ...MARQUEE_TOPICS];

  return (
    <PageContainer>
      <Hero>
        <HeroLabel>
          {AUTHOR.name} <span>/ Software Engineer / Assam, India</span>
        </HeroLabel>
        <HeroTitle aria-label="Build things, write them down.">
          <KineticTitle />
        </HeroTitle>
        <HeroBio>{AUTHOR.bio}</HeroBio>
        <p style={{ marginTop: '1.5rem' }}>
          <a
            href="/rss.xml"
            style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.6 }}
            aria-label="Subscribe to Journal blog via RSS"
          >
            ⬡ Subscribe via RSS
          </a>
        </p>
      </Hero>

      <Marquee aria-hidden="true">
        <div className="track">
          {tickerItems.map((topic, i) => (
            <span key={i}>
              {topic} <i>·</i>
            </span>
          ))}
        </div>
      </Marquee>

      <Featured to={`/blog/${latest.slug}`}>
        <FeaturedKicker>
          Latest essay <span>/ {formatPostDate(latest.date)} / {postReadingTime(latest)} min</span>
        </FeaturedKicker>
        <FeaturedTitle>{latest.title}</FeaturedTitle>
        <FeaturedExcerpt>{latest.excerpt}</FeaturedExcerpt>
        <FeaturedCta>Read the essay</FeaturedCta>
      </Featured>

      <IndexHeader>
        <h2>The Index</h2>
        <span>{blogPosts.length} essays</span>
      </IndexHeader>

      <IndexList ref={listRef}>
        {rest.map((post, i) => (
          <Row key={post.slug} to={`/blog/${post.slug}`}>
            <RowNumber>{fmt3(rest.length - i)}</RowNumber>
            <RowBody>
              <RowTitle>{post.title}</RowTitle>
              <RowExcerpt>{post.excerpt}</RowExcerpt>
            </RowBody>
            <RowMeta>
              <b>{post.tags[0]}</b>
              {formatPostDate(post.date)} / {postReadingTime(post)} min
            </RowMeta>
          </Row>
        ))}
      </IndexList>
    </PageContainer>
  );
};

export default BlogHome;
