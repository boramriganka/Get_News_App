import React, { useEffect, useState, useMemo } from 'react';
import styled from 'styled-components';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategoryNews } from '../actions/category_actions';
import ArticleCard from './ArticleCard';
import SkeletonCard from './SkeletonCard';
import { applyMuteFilters } from '../utils/applyMuteFilters';
import { selectMuteItems } from '../store/muteFiltersSlice';
import { selectUserPrefs, setFeedSort } from '../store/userPrefsSlice';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SortIcon from '@mui/icons-material/Sort';
import Tooltip from '@mui/material/Tooltip';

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

const SortToggle = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  padding: 0.6rem 1rem;
  border-radius: 4px;
  font-weight: 700;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;

  &:hover {
    color: ${({ theme }) => theme.text};
    border-color: ${({ theme }) => theme.text};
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
    const { feedSort } = useSelector(selectUserPrefs);

    const rawArticles = useMemo(
      () => categoryNewsMap[id.toLowerCase()] || [],
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [categoryNewsMap, id]
    );

    const filtered = useMemo(
      () => applyMuteFilters(rawArticles, muteItems),
      [rawArticles, muteItems]
    );

    const articles = useMemo(
      () =>
        feedSort === 'newest'
          ? [...filtered].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
          : filtered,
      [filtered, feedSort]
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
                  <Tooltip title={feedSort === 'newest' ? 'Switch to relevance order' : 'Switch to newest first'}>
                    <SortToggle
                      $active={feedSort === 'newest'}
                      onClick={() => dispatch(setFeedSort(feedSort === 'newest' ? 'api' : 'newest'))}
                      aria-label={`Sort order: ${feedSort === 'newest' ? 'Newest first' : 'Relevance'}`}
                      aria-pressed={feedSort === 'newest'}
                    >
                      {feedSort === 'newest'
                        ? <><AccessTimeIcon sx={{ fontSize: 16 }} /> Newest first</>
                        : <><SortIcon sx={{ fontSize: 16 }} /> Relevance</>
                      }
                    </SortToggle>
                  </Tooltip>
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
