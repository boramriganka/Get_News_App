import React, { useEffect, useState, useMemo } from 'react';
import styled from 'styled-components';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategoryNews } from '../actions/category_actions';
import ArticleCard from './ArticleCard';
import SkeletonCard from './SkeletonCard';
import { applyMuteFilters } from '../utils/applyMuteFilters';
import { applyLengthFilter } from '../utils/applyLengthFilter';
import { selectMuteItems } from '../store/muteFiltersSlice';
import { selectUserPrefs, setFeedSort, setFeedLength } from '../store/userPrefsSlice';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SortIcon from '@mui/icons-material/Sort';

const PageContainer = styled.div`
  padding: 2rem 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
`;

const SectionHeader = styled.div`
  margin-bottom: 4rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const CategoryTitle = styled.h1`
  font-size: clamp(3rem, 10vw, 6rem);
  line-height: 1;
  text-transform: capitalize;
  margin: 0;
  letter-spacing: -0.04em;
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

const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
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

const LengthGroup = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
`;

const LengthBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  background: ${({ theme, $active }) => $active ? theme.accent : 'transparent'};
  border: none;
  border-right: 1px solid ${({ theme }) => theme.border};
  padding: 0.55rem 0.8rem;
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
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

  a {
    font-size: 0.8rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.accent};
  }
`;

const CategoryNews = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(true);
    const categoryNewsMap = useSelector(state => state.CategoryNews.categoryNews);
    const muteItems = useSelector(selectMuteItems);
    const { feedSort, feedLength } = useSelector(selectUserPrefs);

    const rawArticles = useMemo(
      () => categoryNewsMap[id.toLowerCase()] || [],
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [categoryNewsMap, id]
    );

    const filtered = useMemo(
      () => applyMuteFilters(rawArticles, muteItems),
      [rawArticles, muteItems]
    );

    const lengthFiltered = useMemo(
      () => applyLengthFilter(filtered, feedLength),
      [filtered, feedLength]
    );

    const articles = useMemo(
      () =>
        feedSort === 'newest'
          ? [...lengthFiltered].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
          : lengthFiltered,
      [lengthFiltered, feedSort]
    );

    useEffect(() => {
        const loadCategoryNews = async () => {
            setLoading(true);
            await dispatch(fetchCategoryNews(id));
            setLoading(false);
            window.scrollTo(0, 0);
        };
        loadCategoryNews();
    }, [id, dispatch]);

    return (
        <PageContainer>
            <SectionHeader>
                <HeaderRow>
                  <CategoryTitle>{id}</CategoryTitle>
                  <LengthGroup role="group" aria-label="Article length filter">
                    <LengthBtn $active={feedLength === 'all'} onClick={() => dispatch(setFeedLength('all'))} aria-pressed={feedLength === 'all'}>All</LengthBtn>
                    <LengthBtn $active={feedLength === 'short'} onClick={() => dispatch(setFeedLength('short'))} aria-pressed={feedLength === 'short'}>&lt;5 min</LengthBtn>
                    <LengthBtn $active={feedLength === 'medium'} onClick={() => dispatch(setFeedLength('medium'))} aria-pressed={feedLength === 'medium'}>5–9 min</LengthBtn>
                    <LengthBtn $active={feedLength === 'long'} onClick={() => dispatch(setFeedLength('long'))} aria-pressed={feedLength === 'long'}>10+ min</LengthBtn>
                  </LengthGroup>
                  <SortGroup role="group" aria-label="Sort order">
                    <SortBtn
                      $active={feedSort === 'api'}
                      onClick={() => dispatch(setFeedSort('api'))}
                      aria-pressed={feedSort === 'api'}
                    >
                      <SortIcon sx={{ fontSize: 14 }} /> Relevance
                    </SortBtn>
                    <SortBtn
                      $active={feedSort === 'newest'}
                      onClick={() => dispatch(setFeedSort('newest'))}
                      aria-pressed={feedSort === 'newest'}
                    >
                      <AccessTimeIcon sx={{ fontSize: 14 }} /> Newest
                    </SortBtn>
                  </SortGroup>
                </HeaderRow>
                <p style={{color: 'var(--text-secondary)', marginTop: '1rem', fontSize: '1.1rem', fontWeight: 500}}>
                    Latest updates from {id} world.
                </p>
            </SectionHeader>

            {loading ? (
                <Grid>
                    {[...Array(6)].map((_, i) => (
                        <SkeletonCard key={i} variant={i === 0 ? 'hero' : i < 3 ? 'featured' : 'compact'} />
                    ))}
                </Grid>
            ) : rawArticles.length > 0 && articles.length === 0 ? (
                <EmptyMuted>
                  <p>All articles in this category have been muted.</p>
                  <Link to="/news/settings">Manage muted sources →</Link>
                </EmptyMuted>
            ) : articles.length > 0 ? (
                <Grid>
                    {articles.map((article, index) => (
                        <ArticleCard
                            key={(article.url || article.title) + index}
                            article={article}
                            variant={index === 0 ? 'hero' : index < 3 ? 'featured' : 'compact'}
                        />
                    ))}
                </Grid>
            ) : (
                <div style={{textAlign: 'center', padding: '6rem 0'}}>
                    <p style={{fontSize: '1.5rem', opacity: 0.4, fontStyle: 'italic', fontFamily: 'var(--font-serif)'}}>
                        No articles found for this category.
                    </p>
                </div>
            )}
        </PageContainer>
    );
};

export default CategoryNews;
