import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import InfoIcon from '@mui/icons-material/Info';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SortIcon from '@mui/icons-material/Sort';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';

const BATCH = 24; // articles rendered per lazy-load increment

const PageContainer = styled.div`
  padding: 2rem var(--gut);
  max-width: 1760px;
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
  letter-spacing: -0.035em;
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
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  font-weight: 560;
  color: ${({ theme }) => theme.textSecondary};
  margin-right: -0.5rem;

  @media (max-width: 600px) { display: none; }
`;

const SortGroup = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.border};
  overflow: hidden;
  flex-shrink: 0;
`;

const SortBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: ${({ theme, $active }) => $active ? theme.text : 'transparent'};
  border: none;
  border-right: 1px solid ${({ theme }) => theme.border};
  padding: 0.55rem 0.9rem;
  font-family: var(--font-sans);
  font-weight: 560;
  font-size: 0.875rem;
  color: ${({ theme, $active }) => $active ? theme.body : theme.textSecondary};
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;

  &:last-child { border-right: none; }

  &:hover:not(:disabled) {
    background: ${({ theme, $active }) => $active ? theme.text : theme.border};
    color: ${({ theme, $active }) => $active ? theme.body : theme.text};
  }
`;

const LengthBtn = styled(SortBtn)`
  padding: 0.55rem 0.8rem;
  font-size: 0.8125rem;
`;

const Sentinel = styled.div`
  height: 1px;
`;

const LoadingMore = styled.div`
  text-align: center;
  padding: 2.5rem 0;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const EmptyMuted = styled.div`
  text-align: center;
  padding: 6rem 0;

  p {
    font-size: 1.2rem;
    font-style: italic;
    font-family: var(--font-serif);
    margin-bottom: 1.5rem;
  }

  a, button {
    font-size: 0.8rem;
    font-weight: 560;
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

const Main = ({ switcher }) => {
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedSources, setSelectedSources] = useState(new Set());
  const [visibleCount, setVisibleCount] = useState(BATCH);
  const sentinelRef = useRef(null);

  const open = Boolean(anchorEl);

  const customNewsSelector = useSelector((state) => state.CustomSearch);
  const rawArticles = customNewsSelector.customNews;
  const alreadyHere = useRef(rawArticles.some((a) => a.rank !== undefined)); // the paper has fetched it
  const muteItems = useSelector(selectMuteItems);
  const { feedSort, feedLength, dedupe } = useSelector(selectUserPrefs);
  const dispatch = useDispatch();

  // Aggregate every category from all sources on first visit, once.
  useEffect(() => {
    if (alreadyHere.current) { setLoading(false); return undefined; }
    let active = true;
    setLoading(true);
    dispatch(fetchAggregatedNews()).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [dispatch]);


  const filtered = useMemo(
    () => applyMuteFilters(rawArticles, muteItems),
    [rawArticles, muteItems]
  );

  const sourceList = useMemo(() => distinctSources(filtered), [filtered]);

  const sourceFiltered = useMemo(
    () => applySourceFilter(filtered, selectedSources),
    [filtered, selectedSources]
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

  // Infinite scroll: grow the window as the sentinel enters the viewport.
  useEffect(() => {
    if (!hasMore) return undefined;
    const el = sentinelRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => c + BATCH);
        }
      },
      { rootMargin: '600px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, visibleArticles.length]);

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
          PaperProps={{ sx: { p: 3, maxWidth: 350, borderRadius: 0 } }}
        >
          <Typography variant="h6" sx={{ fontWeight: 560, mb: 1, fontFamily: 'var(--font-sans)' }}>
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
            : `${rawArticles.length} stories from ${sourceList.length} ${sourceList.length === 1 ? 'source' : 'sources'}, mixed for you.`}
        </Subtitle>

        <Controls>
          {switcher}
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

      {loading ? (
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
          {hasMore && (
            <>
              <Sentinel ref={sentinelRef} />
              <LoadingMore>Loading more stories…</LoadingMore>
            </>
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
          <p style={{ fontSize: '1.5rem', opacity: 0.8, fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>
            Couldn't load stories right now. Please try again shortly.
          </p>
        </div>
      )}
    </PageContainer>
  );
};

export default Main;
