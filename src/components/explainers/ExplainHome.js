import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { CATEGORIES } from '../../explainers/categories';
import allExplainers, { getFeatured } from '../../explainers/index';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { fetchAggregatedNews } from '../../actions/fetch_aggregated_news';
import { usePageMeta } from '../../hooks/usePageMeta';
import SinceYourLastVisit from '../retention/SinceYourLastVisit';

// ── Page ─────────────────────────────────────────────────────────────────────

const Page = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem 5rem;
`;

// ── Hero (PRD §3.2) ──────────────────────────────────────────────────────────

const Hero = styled.section`
  padding: 4rem 0 3.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 3.5rem;
`;

const HeroTitle = styled.h1`
  font-family: var(--font-serif);
  font-size: var(--text-4xl);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.05;
  color: ${({ theme }) => theme.ink};
  max-width: 18ch;
  margin: 0 0 1.5rem;
`;

const HeroSub = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-lg);
  font-style: italic;
  color: ${({ theme }) => theme.textMuted};
  line-height: 1.6;
  max-width: 52ch;
  margin: 0 0 2.5rem;
`;

const HeroActions = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const PrimaryBtn = styled(Link)`
  display: inline-block;
  padding: 0.75rem 1.75rem;
  background: ${({ theme }) => theme.ink};
  color: ${({ theme }) => theme.textInverse};
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.02em;
  border: 2px solid ${({ theme }) => theme.ink};
  transition: background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover, &:focus-visible {
    background: transparent;
    color: ${({ theme }) => theme.ink};
  }
`;

const SecondaryBtn = styled(Link)`
  display: inline-block;
  padding: 0.75rem 1.75rem;
  background: transparent;
  color: ${({ theme }) => theme.ink};
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.02em;
  border: 2px solid ${({ theme }) => theme.ink};
  transition: background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover, &:focus-visible {
    background: ${({ theme }) => theme.ink};
    color: ${({ theme }) => theme.textInverse};
  }
`;

// ── Level demo (PRD §3.3) ────────────────────────────────────────────────────

const DemoSection = styled.section`
  margin-bottom: 4rem;
  padding: 2rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.paperSoft};
`;

const DemoLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textMuted};
  margin-bottom: 1rem;
`;

const DemoFieldset = styled.fieldset`
  border: none;
  padding: 0;
  margin: 0 0 1rem;

  legend {
    position: absolute;
    width: 1px; height: 1px;
    overflow: hidden; clip: rect(0,0,0,0);
    white-space: nowrap;
  }
`;

const DemoLevels = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const DemoLevelBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  padding: 0.3rem 0.85rem;
  border-radius: 999px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.body : theme.textSecondary};
  cursor: pointer;
  transition: all var(--dur-fast) var(--ease-out);

  &:hover:not([aria-pressed="true"]) {
    border-color: ${({ theme }) => theme.textMuted};
    color: ${({ theme }) => theme.ink};
  }
`;

const DemoContent = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-lg);
  line-height: 1.65;
  color: ${({ theme }) => theme.ink};
  transition: opacity var(--dur-fast) var(--ease-out);
`;

const DEMO_LEVELS = [
  {
    id: 'simple',
    label: 'Simple',
    content: 'ChatGPT is a very convincing autocomplete engine — it predicts the next word so well that the result reads like human writing.',
  },
  {
    id: 'technical',
    label: 'Technical',
    content: 'A transformer-based language model trained with RLHF; at inference, it samples token distributions conditioned on a prompt, constrained by a system message and a safety classifier.',
  },
  {
    id: 'diagram',
    label: 'Diagram',
    content: 'Diagram mode puts the interactive visual first — minimal text, just the key steps. Every section is trimmed to two sentences so the concept lands quickly.',
  },
];

// ── Browse topics (PRD §3.5) ─────────────────────────────────────────────────

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

// Header row: a section label on the left, a "see all" link on the right.
const TodayHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const TopicList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 4rem;
`;

const TopicRow = styled.li`
  border-top: 1px solid ${({ theme }) => theme.border};

  &:last-child { border-bottom: 1px solid ${({ theme }) => theme.border}; }
`;

const TopicLink = styled(Link)`
  display: flex;
  align-items: baseline;
  gap: 2rem;
  padding: var(--sp-4) 0;
  text-decoration: none;
  color: inherit;

  &:hover .topic-arrow,
  &:focus-visible .topic-arrow {
    transform: translateX(4px);
  }

  /* On narrow screens the rigid three-column row collapses badly, so stack:
     name + arrow on the first line, blurb beneath, count last. */
  @media (max-width: 640px) {
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 1rem;
  }
`;

const TopicName = styled.span`
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 500;
  color: ${({ theme }) => theme.ink};
  flex: 0 0 auto;
  min-width: 12ch;

  @media (max-width: 640px) {
    order: 1;
    flex: 1 1 auto;
    min-width: 0;
    font-size: var(--text-lg);
  }
`;

const TopicBlurb = styled.span`
  font-size: var(--text-base);
  color: ${({ theme }) => theme.textMuted};
  flex: 1;

  @media (max-width: 640px) {
    order: 3;
    flex: 1 1 100%;
    font-size: var(--text-sm);
    line-height: 1.45;
  }
`;

const TopicCount = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  white-space: nowrap;

  @media (max-width: 640px) {
    order: 4;
    flex: 1 1 100%;
  }
`;

const TopicArrow = styled.span`
  font-size: 1.1rem;
  color: ${({ theme }) => theme.textMuted};
  transition: transform var(--dur-fast) var(--ease-out);
  flex-shrink: 0;

  @media (max-width: 640px) {
    order: 2;
    margin-left: auto;
  }
`;

// ── Featured (kept from original) ───────────────────────────────────────────

const FeaturedSection = styled.section`
  margin-bottom: 4rem;
`;

const FeaturedGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  overflow: hidden;
`;

const FeaturedCard = styled(Link)`
  display: block;
  padding: 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background var(--dur-fast) var(--ease-out);

  &:hover { background: ${({ theme }) => theme.surface}; }
`;

const CardCategory = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  display: block;
  margin-bottom: 0.5rem;
`;

const CardTitle = styled.h3`
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.2;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.5rem;
`;

const CardMeta = styled.div`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.6rem;
`;

const CardPromise = styled.p`
  font-size: var(--text-sm);
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.5;
  margin: 0;
`;

// ── All explainers list ──────────────────────────────────────────────────────

const AllSection = styled.section``;

const AllGrid = styled.div`
  display: grid;
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  overflow: hidden;
`;

const AllCard = styled(Link)`
  display: flex;
  align-items: baseline;
  gap: 1.5rem;
  padding: 1rem 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background var(--dur-fast) var(--ease-out);

  &:hover { background: ${({ theme }) => theme.surface}; }

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 0.35rem;
  }
`;

const AllCat = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  min-width: 80px;
`;

const AllTitle = styled.span`
  font-family: var(--font-serif);
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
  flex: 1;
`;

const AllMeta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
`;

// ── Today in Technology (PRD §3.4) ──────────────────────────────────────────

const TodaySection = styled.section`
  margin-bottom: 4rem;
  padding-bottom: 3.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const TodayLead = styled.a`
  display: block;
  text-decoration: none;
  color: inherit;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  &:hover .today-lead-title { color: ${({ theme }) => theme.accent}; }
`;

const TodayLeadImg = styled.img`
  width: 100%;
  aspect-ratio: 16 / 7;
  object-fit: cover;
  margin-bottom: 1rem;
  background: ${({ theme }) => theme.surface};
`;

const TodayLeadTitle = styled.h2`
  font-family: var(--font-serif);
  font-size: var(--text-2xl);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 0.5rem;
  transition: color var(--dur-fast) var(--ease-out);
`;

const TodayLeadDesc = styled.p`
  font-size: var(--text-base);
  color: ${({ theme }) => theme.textMuted};
  line-height: 1.55;
  margin: 0 0 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const TodayMeta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  letter-spacing: 0.04em;
`;

const TodaySecondaryGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const TodaySecondaryCard = styled.a`
  display: grid;
  grid-template-columns: 1fr 88px;
  gap: 0.75rem;
  align-items: start;
  text-decoration: none;
  color: inherit;

  &:hover .today-sec-title { color: ${({ theme }) => theme.accent}; }

  @media (max-width: 480px) {
    grid-template-columns: 1fr 72px;
  }
`;

const TodaySecImg = styled.img`
  width: 88px;
  height: 66px;
  object-fit: cover;
  flex-shrink: 0;
  background: ${({ theme }) => theme.surface};

  @media (max-width: 480px) {
    width: 72px;
    height: 54px;
  }
`;

const TodaySecTitle = styled.h3`
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.2;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 0.35rem;
  transition: color var(--dur-fast) var(--ease-out);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const TodayCompactList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const TodayCompactItem = styled.li`
  border-top: 1px solid ${({ theme }) => theme.border};

  &:last-child { border-bottom: 1px solid ${({ theme }) => theme.border}; }
`;

const TodayCompactLink = styled.a`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding: 0.75rem 0;
  text-decoration: none;
  color: inherit;

  &:hover .today-compact-title { color: ${({ theme }) => theme.accent}; }

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 0.25rem;
  }
`;

const TodayCompactTitle = styled.span`
  font-size: var(--text-base);
  color: ${({ theme }) => theme.ink};
  flex: 1;
  transition: color var(--dur-fast) var(--ease-out);
  line-height: 1.4;
`;

const TodayCompactMeta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  white-space: nowrap;
  letter-spacing: 0.04em;
`;

const TodaySeeAll = styled(Link)`
  display: inline-block;
  margin-top: 1.25rem;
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

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 3600) return `${Math.round(diff / 60)}m`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h`;
  return `${Math.round(diff / 86400)}d`;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const getCategoryCount = (catId) => allExplainers.filter((e) => e.category === catId).length;
const getCategoryName = (catId) => CATEGORIES.find((c) => c.id === catId)?.short || catId;

// ── Component ────────────────────────────────────────────────────────────────

const ExplainHome = () => {
  const featured = getFeatured();
  const featuredRef = useScrollReveal();
  const allRef = useScrollReveal();
  const [demoLevel, setDemoLevel] = useState('simple');
  const activeDemo = DEMO_LEVELS.find((l) => l.id === demoLevel) ?? DEMO_LEVELS[0];

  const dispatch = useDispatch();
  const allNews = useSelector((s) => s.CustomSearch.customNews);

  useEffect(() => {
    if (allNews.length === 0) dispatch(fetchAggregatedNews());
  }, [dispatch, allNews.length]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://journalofficial.com';
  usePageMeta({
    title: 'Journal — Technology, explained',
    description: 'Original explainers and a focused Newsroom for the ideas changing software.',
    canonical: `${origin}/`,
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Journal',
        url: origin,
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${origin}/news/search?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  });

  const techNews = allNews
    .filter((a) => a.category === 'technology' && a.title && a.url)
    .slice(0, 7);
  const [leadStory, sec1, sec2, ...compact] = techNews;

  return (
    <Page>
      {/* Hero — PRD §3.2 */}
      <Hero>
        <HeroTitle>
          {'Understand technology. Follow what matters.'.split(' ').map((word, i) => (
            <span
              key={i}
              className="kinetic-letter"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {word}{' '}
            </span>
          ))}
        </HeroTitle>
        <HeroSub>
          Original explainers and a focused Newsroom for the ideas changing software.
        </HeroSub>
        <HeroActions>
          <PrimaryBtn to="/explained">Explore Explainers</PrimaryBtn>
          <SecondaryBtn to="/news">Open Newsroom</SecondaryBtn>
        </HeroActions>
      </Hero>

      {/* Since your last visit — PRD §9.6 (returning readers only) */}
      <SinceYourLastVisit />

      {/* Today in Technology — PRD §3.4 */}
      {leadStory && (
        <TodaySection aria-label="Today in Technology">
          <SectionLabel>Today in Technology</SectionLabel>

          {/* Lead story */}
          <TodayLead href={leadStory.url} target="_blank" rel="noopener noreferrer">
            {leadStory.urlToImage && (
              <TodayLeadImg
                src={leadStory.urlToImage}
                alt=""
                loading="eager"
                fetchpriority="high"
                width="1200"
                height="525"
              />
            )}
            <TodayLeadTitle className="today-lead-title">{leadStory.title}</TodayLeadTitle>
            {leadStory.description && (
              <TodayLeadDesc>{leadStory.description}</TodayLeadDesc>
            )}
            <TodayMeta>
              {leadStory.source?.name}
              {leadStory.publishedAt ? ` · ${timeAgo(leadStory.publishedAt)}` : ''}
            </TodayMeta>
          </TodayLead>

          {/* Two secondary stories */}
          {(sec1 || sec2) && (
            <TodaySecondaryGrid>
              {[sec1, sec2].filter(Boolean).map((story) => (
                <TodaySecondaryCard
                  key={story._id || story.url}
                  href={story.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div>
                    <TodaySecTitle className="today-sec-title">{story.title}</TodaySecTitle>
                    <TodayMeta>
                      {story.source?.name}
                      {story.publishedAt ? ` · ${timeAgo(story.publishedAt)}` : ''}
                    </TodayMeta>
                  </div>
                  {story.urlToImage && (
                    <TodaySecImg
                      src={story.urlToImage}
                      alt=""
                      loading="lazy"
                      width="88"
                      height="66"
                    />
                  )}
                </TodaySecondaryCard>
              ))}
            </TodaySecondaryGrid>
          )}

          {/* Compact list */}
          {compact.length > 0 && (
            <TodayCompactList>
              {compact.map((story) => (
                <TodayCompactItem key={story._id || story.url}>
                  <TodayCompactLink href={story.url} target="_blank" rel="noopener noreferrer">
                    <TodayCompactTitle className="today-compact-title">
                      {story.title}
                    </TodayCompactTitle>
                    <TodayCompactMeta>
                      {story.source?.name}
                      {story.publishedAt ? ` · ${timeAgo(story.publishedAt)}` : ''}
                    </TodayCompactMeta>
                  </TodayCompactLink>
                </TodayCompactItem>
              ))}
            </TodayCompactList>
          )}

          <TodaySeeAll to="/news">Open Newsroom →</TodaySeeAll>
        </TodaySection>
      )}

      {/* Explanation-level demo — PRD §3.3 */}
      <DemoSection aria-label="Explanation level preview">
        <DemoLabel>See how explanations work</DemoLabel>
        <DemoFieldset>
          <legend>Explanation level</legend>
          <DemoLevels role="group" aria-label="Explanation level">
            {DEMO_LEVELS.map((l) => (
              <DemoLevelBtn
                key={l.id}
                type="button"
                $active={demoLevel === l.id}
                aria-pressed={demoLevel === l.id}
                onClick={() => setDemoLevel(l.id)}
              >
                {l.label}
              </DemoLevelBtn>
            ))}
          </DemoLevels>
        </DemoFieldset>
        <DemoContent aria-live="polite">{activeDemo.content}</DemoContent>
      </DemoSection>

      {/* Browse topics — PRD §3.5 */}
      <section aria-label="Browse topics">
        <SectionLabel>Browse by topic</SectionLabel>
        <TopicList>
          {CATEGORIES.map((cat) => {
            const count = getCategoryCount(cat.id);
            return (
              <TopicRow key={cat.id}>
                <TopicLink to={`/topic/${cat.id}`}>
                  <TopicName>{cat.label}</TopicName>
                  <TopicBlurb>{cat.blurb}</TopicBlurb>
                  {count > 0 && (
                    <TopicCount>{count} article{count !== 1 ? 's' : ''}</TopicCount>
                  )}
                  <TopicArrow className="topic-arrow" aria-hidden="true">→</TopicArrow>
                </TopicLink>
              </TopicRow>
            );
          })}
        </TopicList>
      </section>

      {/* Featured explainers */}
      <FeaturedSection>
        <SectionLabel>Featured</SectionLabel>
        <FeaturedGrid ref={featuredRef}>
          {featured.map((e) => (
            <FeaturedCard key={e.slug} to={`/explained/${e.slug}`}>
              <CardCategory>{getCategoryName(e.category)}</CardCategory>
              <CardTitle>{e.title}</CardTitle>
              <CardMeta>{e.readingTime} min read</CardMeta>
              <CardPromise>{e.promise}</CardPromise>
            </FeaturedCard>
          ))}
        </FeaturedGrid>
      </FeaturedSection>

      {/* All explainers */}
      <AllSection>
        <TodayHead>
          <SectionLabel>All explainers</SectionLabel>
          <TodaySeeAll to="/explained">Filter &amp; sort all →</TodaySeeAll>
        </TodayHead>
        <AllGrid ref={allRef}>
          {allExplainers.map((e) => (
            <AllCard key={e.slug} to={`/explained/${e.slug}`}>
              <AllCat>{getCategoryName(e.category)}</AllCat>
              <AllTitle>{e.title}</AllTitle>
              <AllMeta>{e.readingTime} min</AllMeta>
            </AllCard>
          ))}
        </AllGrid>
      </AllSection>
    </Page>
  );
};

export default ExplainHome;
