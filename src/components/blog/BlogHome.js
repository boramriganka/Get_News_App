import React, { useMemo } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import blogPosts, { AUTHOR, formatPostDate, postReadingTime } from '../../data/blogPosts';
import useScrollReveal from '../../hooks/useScrollReveal';
import { usePageMeta } from '../../hooks/usePageMeta';

const PageContainer = styled.div`
  padding: 0 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
`;

// ── Hero ─────────────────────────────────────────────────────────────────────

const Hero = styled.section`
  padding: 5rem 0 3.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 2.5rem;

  @media (max-width: 700px) {
    padding: 3.5rem 0 2.5rem;
  }
`;

const HeroLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 1.5rem;
`;

const HeroTitle = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2.4rem, 6vw, 5rem);
  font-weight: 500;
  line-height: 1.04;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 1.5rem;
  max-width: 18ch;

  em {
    font-style: italic;
    color: ${({ theme }) => theme.accent};
  }
`;

const HeroBio = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-base);
  line-height: 1.65;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 52ch;
  margin-bottom: 1.25rem;
`;

const RssLink = styled.a`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  border-bottom: 1px solid currentColor;
  padding-bottom: 1px;
  transition: color var(--dur-fast) var(--ease-out);

  &:hover { color: ${({ theme }) => theme.ink}; }
`;

// ── Tag navigation (PRD §8.1) ─────────────────────────────────────────────────

const TagNav = styled.nav`
  margin: 2.5rem 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
`;

const TagNavLabel = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textFaint};
  margin-right: 0.5rem;
`;

const TagLink = styled(Link)`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  padding: 0.3rem 0.7rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 999px;
  color: ${({ theme }) => theme.textSecondary};
  transition: border-color var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
  }
`;

// ── Featured (PRD §8.1) ───────────────────────────────────────────────────────

const FeaturedLink = styled(Link)`
  display: block;
  padding: 3rem 0 3rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 2.5rem;

  &:hover h2 { color: ${({ theme }) => theme.accent}; }
`;

const EssayLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1rem;
`;

const FeaturedTitle = styled.h2`
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.08;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 1rem;
  transition: color var(--dur-fast) var(--ease-out);
`;

const FeaturedExcerpt = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-base);
  line-height: 1.65;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 60ch;
  margin-bottom: 1rem;
`;

const PostMeta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  letter-spacing: 0.04em;
`;

// ── Secondary 50/50 grid (PRD §8.1) ──────────────────────────────────────────

const SecondaryGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 3rem;
  padding-bottom: 3rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const SecondaryCard = styled(Link)`
  display: block;

  &:hover h3 { color: ${({ theme }) => theme.accent}; }
`;

const SecondaryTitle = styled.h3`
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.15;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 0.5rem;
  transition: color var(--dur-fast) var(--ease-out);
`;

const SecondaryExcerpt = styled.p`
  font-size: var(--text-sm);
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.5;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

// ── Archive list (PRD §8.1) ───────────────────────────────────────────────────

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

const ArchiveList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 5rem;
`;

const ArchiveItem = styled.li`
  border-top: 1px solid ${({ theme }) => theme.border};
  &:last-child { border-bottom: 1px solid ${({ theme }) => theme.border}; }
`;

const ArchiveLink = styled(Link)`
  display: flex;
  align-items: baseline;
  gap: 1.5rem;
  padding: 1rem 0;
  color: inherit;

  &:hover .archive-title { color: ${({ theme }) => theme.accent}; }

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 0.25rem;
  }
`;

const ArchiveTitle = styled.span`
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 500;
  color: ${({ theme }) => theme.ink};
  flex: 1;
  transition: color var(--dur-fast) var(--ease-out);
`;

const ArchiveMeta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  white-space: nowrap;
  letter-spacing: 0.04em;
`;

// ── Component ─────────────────────────────────────────────────────────────────

const BlogHome = () => {
  const [featured, secondary1, secondary2, ...archive] = blogPosts;
  const archiveRef = useScrollReveal();

  usePageMeta({
    title: 'Blog — Mriganka Bora',
    description: 'Essays on engineering, design, and the craft of building software for the web.',
    canonical: `${typeof window !== 'undefined' ? window.location.origin : ''}/blog`,
  });

  const uniqueTags = useMemo(() => {
    const seen = new Set();
    const tags = [];
    blogPosts.forEach((p) => p.tags?.forEach((t) => {
      if (!seen.has(t)) { seen.add(t); tags.push(t); }
    }));
    return tags.slice(0, 12);
  }, []);

  return (
    <PageContainer>
      <Hero>
        <HeroLabel>{AUTHOR.name} · Personal blog</HeroLabel>
        <HeroTitle>
          Build things, <em>write them down.</em>
        </HeroTitle>
        <HeroBio>{AUTHOR.bio}</HeroBio>
        <RssLink href="/rss.xml" aria-label="Subscribe via RSS">Subscribe via RSS</RssLink>
      </Hero>

      {/* Tag navigation — <a> links (PRD §8.1) */}
      <TagNav aria-label="Browse by tag">
        <TagNavLabel>Tags</TagNavLabel>
        {uniqueTags.map((tag) => (
          <TagLink key={tag} to={`/blog/tag/${encodeURIComponent(tag.toLowerCase())}`}>
            {tag}
          </TagLink>
        ))}
      </TagNav>

      {/* Featured essay */}
      {featured && (
        <FeaturedLink to={`/blog/${featured.slug}`}>
          <EssayLabel>Essay</EssayLabel>
          <FeaturedTitle>{featured.title}</FeaturedTitle>
          <FeaturedExcerpt>{featured.excerpt}</FeaturedExcerpt>
          <PostMeta>
            {formatPostDate(featured.date)} · {postReadingTime(featured)} min read
          </PostMeta>
        </FeaturedLink>
      )}

      {/* Two secondary essays — 50/50 grid */}
      {(secondary1 || secondary2) && (
        <SecondaryGrid>
          {[secondary1, secondary2].filter(Boolean).map((post) => (
            <SecondaryCard key={post.slug} to={`/blog/${post.slug}`}>
              <EssayLabel>Essay</EssayLabel>
              <SecondaryTitle>{post.title}</SecondaryTitle>
              <SecondaryExcerpt>{post.excerpt}</SecondaryExcerpt>
              <PostMeta>
                {formatPostDate(post.date)} · {postReadingTime(post)} min
              </PostMeta>
            </SecondaryCard>
          ))}
        </SecondaryGrid>
      )}

      {/* Archive — rule-separated list rows */}
      <SectionLabel>All essays</SectionLabel>
      <ArchiveList ref={archiveRef}>
        {archive.map((post) => (
          <ArchiveItem key={post.slug}>
            <ArchiveLink to={`/blog/${post.slug}`}>
              <ArchiveTitle className="archive-title">{post.title}</ArchiveTitle>
              <ArchiveMeta>
                {post.tags?.[0] && `${post.tags[0]} · `}
                {formatPostDate(post.date)}
              </ArchiveMeta>
            </ArchiveLink>
          </ArchiveItem>
        ))}
      </ArchiveList>
    </PageContainer>
  );
};

export default BlogHome;
