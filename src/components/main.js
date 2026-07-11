import { Popover, Typography } from './ui/primitives';
import { InfoIcon, AccessTimeIcon, SortIcon } from './ui/icons';
import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { fetchAggregatedNews } from "../actions/fetch_aggregated_news";
import { applyMuteFilters } from '../utils/applyMuteFilters';
import { applyLengthFilter } from '../utils/applyLengthFilter';
import { applySourceFilter, distinctSources } from '../utils/applySourceFilter';
import { deduplicateArticles } from '../utils/deduplicateArticles';
import { selectMuteItems } from '../store/muteFiltersSlice';
import { selectUserPrefs, setFeedSort, setFeedLength, setDedupe } from '../store/userPrefsSlice';
import { FEATURES } from '../config/features';
import styled from 'styled-components';
import ArticleCard from './ArticleCard';
import SkeletonCard from './SkeletonCard';
import SourceFilter from './news/SourceFilter';
import { Link } from 'react-router-dom';

const BATCH = 24; // articles rendered per lazy-load increment

// Topic filter — the NewsAPI top-headline categories, in reading order.
const CATEGORY_ORDER = ['general', 'business', 'technology', 'entertainment', 'sports', 'science', 'health'];
const CATEGORY_LABELS = {
  general: 'Top', business: 'Business', technology: 'Technology',
  entertainment: 'Culture', sports: 'Sports', science: 'Science', health: 'Health',
};

const PageContainer = styled.div`
  padding: 2rem 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
`;

const HeaderSection = styled.div`
  margin-bottom: 4rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const Title = styled.h1`
  font-size: clamp(3rem, 10vw, 6rem);
  line-height: 1;
  margin: 0;
  letter-spacing: -0.04em;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const InfoButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  opacity: 0.5;
  transition: opacity 0.2s;

  &:hover { opacity: 1; }
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 1rem;
  font-size: 1.1rem;
  font-weight: 500;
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

const Controls = styled.div`
  display: flex;
  align-items: center;
  margin-top: 2.5rem;
  gap: 1rem;
  flex-wrap: wrap;
`;

const ControlLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  opacity: 0.7;
  margin-right: -0.5rem;

  @media (max-width: 600px) { display: none; }
`;

const SortGroup = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
`;

const SortBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: ${({ theme, $active }) => $active ? theme.accent : 'transparent'};
  border: none;
  border-right: 1px solid ${({ theme }) => theme.border};
  padding: 0.55rem 0.9rem;
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: ${({ theme, $active }) => $active ? '#fff' : theme.textSecondary};
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;

  &:last-child { border-right: none; }

  &:hover:not(:disabled) {
    background: ${({ theme, $active }) => $active ? theme.accent : theme.border};
    color: ${({ theme, $active }) => $active ? '#fff' : theme.text};
  }
`;

const LengthBtn = styled(SortBtn)`
  padding: 0.55rem 0.8rem;
  font-size: 0.68rem;
`;

const LoadMoreBtn = styled.button`
  display: block;
  margin: 3rem auto 0;
  padding: 0.75rem 2.5rem;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out),
              background var(--dur-fast) var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.text};
    background: ${({ theme }) => theme.surface};
  }
`;

const CaughtUp = styled.p`
  text-align: center;
  padding: 2.5rem 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
`;

const EmptyMuted = styled.div`
  text-align: center;
  padding: 6rem 0;

  p {
    font-size: 1.2rem;
    opacity: 0.5;
    font-style: italic;
    font-family: var(--font-serif);
    margin-bottom: 1.5rem;
  }

  a, button {
    font-size: 0.8rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.accent};
    background: none;
    border: none;
    cursor: pointer;
  }
`;

const LoadingGrid = () => (
  <Grid>
    {[...Array(6)].map((_, i) => (
      <SkeletonCard key={i} variant={i === 0 ? 'hero' : i < 3 ? 'featured' : 'compact'} />
    ))}
  </Grid>
);

const Main = () => {
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedSources, setSelectedSources] = useState(new Set());
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(BATCH);

  // Switching topic clears publication picks, which may not exist in the new
  // topic and would otherwise silently empty the feed.
  const pickCategory = (c) => {
    setSelectedCategory(c);
    setSelectedSources(new Set());
  };

  const open = Boolean(anchorEl);

  const customNewsSelector = useSelector((state) => state.CustomSearch);
  const muteItems = useSelector(selectMuteItems);
  const { feedSort, feedLength, dedupe } = useSelector(selectUserPrefs);
  const dispatch = useDispatch();

  // Aggregate every category from all sources. Re-runs when retryKey bumps.
  useEffect(() => {
    let active = true;
    setLoading(true);
    // Safety: force-clear loading after 6s in case fetch chain hangs
    const safety = setTimeout(() => { if (active) setLoading(false); }, 6000);
    dispatch(fetchAggregatedNews()).finally(() => {
      clearTimeout(safety);
      if (active) setLoading(false);
    });
    return () => { active = false; clearTimeout(safety); };
  }, [dispatch, retryKey]);

  const rawArticles = customNewsSelector.customNews;

  const filtered = useMemo(
    () => applyMuteFilters(rawArticles, muteItems),
    [rawArticles, muteItems]
  );

  // Topic/category chips — present categories in the feed, with counts. Built
  // from the mute-filtered set so the counts stay stable as other filters change.
  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const a of filtered) {
      const c = a.category || 'general';
      counts.set(c, (counts.get(c) || 0) + 1);
    }
    return counts;
  }, [filtered]);

  const categoryFiltered = useMemo(
    () =>
      selectedCategory === 'all'
        ? filtered
        : filtered.filter((a) => (a.category || 'general') === selectedCategory),
    [filtered, selectedCategory]
  );

  const sourceList = useMemo(() => distinctSources(categoryFiltered), [categoryFiltered]);

  const sourceFiltered = useMemo(
    () => applySourceFilter(categoryFiltered, selectedSources),
    [categoryFiltered, selectedSources]
  );

  const lengthFiltered = useMemo(
    () => applyLengthFilter(sourceFiltered, feedLength),
    [sourceFiltered, feedLength]
  );

  const deduped = useMemo(
    () =>
      FEATURES.storyClustering && dedupe
        ? deduplicateArticles(lengthFiltered)
        : lengthFiltered,
    [lengthFiltered, dedupe]
  );

  const articles = useMemo(
    () =>
      feedSort === 'newest'
        ? [...deduped].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
        : deduped,
    [deduped, feedSort]
  );

  // Reset the lazy-load window whenever the filtered result set changes.
  useEffect(() => { setVisibleCount(BATCH); }, [articles]);

  const visibleArticles = useMemo(
    () => articles.slice(0, visibleCount),
    [articles, visibleCount]
  );
  const hasMore = visibleCount < articles.length;


  return (
    <PageContainer>
      <HeaderSection>
        <Title>
          The Newsroom
          <InfoButton onClick={(e) => setAnchorEl(e.currentTarget)} aria-label="About bias labels">
            <InfoIcon sx={{ fontSize: 32 }} />
          </InfoButton>
        </Title>
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          PaperProps={{ sx: { p: 3, maxWidth: 350, boxShadow: '0 10px 40px rgba(0,0,0,0.15)', borderRadius: '12px' } }}
        >
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 1, fontFamily: 'Inter' }}>
            About Political Bias Labels
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            These labels represent approximations of news source positioning (Left, Centre-Left,
            Centre, Centre-Right, Right) for informational context. They are not editorial
            judgments and should be used to understand diverse perspectives.
          </Typography>
        </Popover>
        <Subtitle>
          {loading
            ? 'Gathering stories from every source…'
            : `${rawArticles.length} stories from ${sourceList.length} sources, mixed for you.`}
        </Subtitle>

        <Controls>
          <ControlLabel>Topic</ControlLabel>
          <SortGroup role="group" aria-label="Filter by topic">
            <LengthBtn
              $active={selectedCategory === 'all'}
              onClick={() => pickCategory('all')}
              aria-pressed={selectedCategory === 'all'}
            >
              All topics
            </LengthBtn>
            {CATEGORY_ORDER.filter((c) => categoryCounts.get(c) > 0).map((c) => (
              <LengthBtn
                key={c}
                $active={selectedCategory === c}
                onClick={() => pickCategory(c)}
                aria-pressed={selectedCategory === c}
              >
                {CATEGORY_LABELS[c]} <span style={{ opacity: 0.55 }}>{categoryCounts.get(c)}</span>
              </LengthBtn>
            ))}
          </SortGroup>

          <ControlLabel>Publication</ControlLabel>
          <SourceFilter
            sources={sourceList}
            selected={selectedSources}
            onChange={setSelectedSources}
          />

          <ControlLabel>Length</ControlLabel>
          <SortGroup role="group" aria-label="Article length filter">
            <LengthBtn $active={feedLength === 'all'} onClick={() => dispatch(setFeedLength('all'))} aria-pressed={feedLength === 'all'}>All</LengthBtn>
            <LengthBtn $active={feedLength === 'short'} onClick={() => dispatch(setFeedLength('short'))} aria-pressed={feedLength === 'short'}>&lt;5 min</LengthBtn>
            <LengthBtn $active={feedLength === 'medium'} onClick={() => dispatch(setFeedLength('medium'))} aria-pressed={feedLength === 'medium'}>5–9 min</LengthBtn>
            <LengthBtn $active={feedLength === 'long'} onClick={() => dispatch(setFeedLength('long'))} aria-pressed={feedLength === 'long'}>10+ min</LengthBtn>
          </SortGroup>

          <SortGroup role="group" aria-label="Sort order">
            <SortBtn $active={feedSort === 'api'} onClick={() => dispatch(setFeedSort('api'))} aria-pressed={feedSort === 'api'}>
              <SortIcon sx={{ fontSize: 14 }} /> Mixed
            </SortBtn>
            <SortBtn $active={feedSort === 'newest'} onClick={() => dispatch(setFeedSort('newest'))} aria-pressed={feedSort === 'newest'}>
              <AccessTimeIcon sx={{ fontSize: 14 }} /> Newest
            </SortBtn>
          </SortGroup>

          {FEATURES.storyClustering && (
            <SortGroup role="group" aria-label="Story grouping">
              <SortBtn $active={dedupe} onClick={() => dispatch(setDedupe(true))} aria-pressed={dedupe}>
                Grouped
              </SortBtn>
              <SortBtn $active={!dedupe} onClick={() => dispatch(setDedupe(false))} aria-pressed={!dedupe}>
                All stories
              </SortBtn>
            </SortGroup>
          )}
        </Controls>
      </HeaderSection>

      {loading && rawArticles.length === 0 ? (
        <LoadingGrid />
      ) : visibleArticles.length > 0 ? (
        <>
          <Grid>
            {visibleArticles.map((article, index) => (
              <ArticleCard
                key={(article.url || article.title) + index}
                article={article}
                variant={index === 0 ? 'hero' : index < 3 ? 'featured' : 'compact'}
              />
            ))}
          </Grid>
          {hasMore ? (
            <LoadMoreBtn type="button" onClick={() => setVisibleCount((c) => c + BATCH)}>
              Load more stories
            </LoadMoreBtn>
          ) : (
            articles.length > 0 && <CaughtUp>You're caught up</CaughtUp>
          )}
        </>
      ) : rawArticles.length > 0 ? (
        <EmptyMuted>
          <p>
            {selectedSources.size > 0
              ? 'No stories from the selected sources match these filters.'
              : feedLength !== 'all'
                ? 'No articles match this length filter.'
                : 'All articles on this page have been muted.'}
          </p>
          {selectedSources.size > 0 ? (
            <button onClick={() => setSelectedSources(new Set())}>Clear source filter</button>
          ) : feedLength !== 'all' ? (
            <button onClick={() => dispatch(setFeedLength('all'))}>Show all lengths</button>
          ) : (
            <Link to="/news/settings">Manage muted sources →</Link>
          )}
        </EmptyMuted>
      ) : (
        <div style={{ textAlign: 'center', padding: '6rem 0' }}>
          <p style={{ fontSize: '1.5rem', opacity: 0.4, fontFamily: 'var(--font-serif)', fontStyle: 'italic', marginBottom: '1.5rem' }}>
            Couldn't load stories right now.
          </p>
          <button
            type="button"
            onClick={() => setRetryKey((k) => k + 1)}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.10em',
              textTransform: 'uppercase',
              background: 'none',
              border: '1px solid currentColor',
              padding: '0.6rem 1.5rem',
              cursor: 'pointer',
              opacity: 0.6,
            }}
          >
            Try again
          </button>
        </div>
      )}
    </PageContainer>
  );
};

export default Main;
