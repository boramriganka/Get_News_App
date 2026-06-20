import React, { useMemo, useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { useGlobalSearch } from '../hooks/useGlobalSearch';

const Results = styled.div`
  margin-top: 2.5rem;
  max-height: 60vh;
  overflow-y: auto;
`;

const Group = styled.div`
  margin-bottom: 2rem;
`;

const GroupLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.75rem;
`;

const ResultList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const ResultItem = styled.li`
  margin: 0;
`;

const ResultLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
  background: ${({ theme, $active }) => ($active ? `${theme.border}55` : 'none')};
  border-left: 3px solid ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  padding: 0.85rem 1rem;
  border-radius: 4px;
  transition: background var(--dur-fast) var(--ease-out);
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.border}44;
  }
`;

const ResultTitle = styled.span`
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  line-height: 1.3;
`;

const ResultExcerpt = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textSecondary};
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const SeeAll = styled(Link)`
  display: block;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  padding: 0.5rem 1rem;
  margin-top: 0.25rem;
  text-decoration: none;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const SeeAllButton = styled.button`
  background: none;
  border: none;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  padding: 0.5rem 1rem;
  margin-top: 0.25rem;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const EmptyHint = styled.p`
  font-size: 1.1rem;
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 500;
  padding: 1rem;
`;

const GROUP_META = {
  news:     { label: 'In the news',    seeAll: '/news/search' },
  explainer:{ label: 'Explainers',     seeAll: '/' },
  blog:     { label: 'Blog posts',     seeAll: '/blog' },
  radar:    { label: 'Radar signals',  seeAll: '/studio' },
};

const buildRoute = (item, key) => {
  if (key === 'news') {
    return { to: `/news/article/${encodeURIComponent(item.title)}`, state: { article: item.article } };
  }
  return { to: item.route, state: undefined };
};

const GlobalSearchResults = ({ query, onClose }) => {
  const navigate = useNavigate();
  const { localResults, newsResults, isLoading } = useGlobalSearch(query);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);

  const ordered = useMemo(() => {
    const groups = [
      { key: 'news',      items: newsResults },
      { key: 'explainer', items: localResults.explainers },
      { key: 'blog',      items: localResults.blog },
      { key: 'radar',     items: localResults.radar },
    ];
    const flat = [];
    groups.forEach(({ key, items }) => items.forEach((item) => flat.push({ ...item, group: key })));
    return { groups, flat };
  }, [newsResults, localResults]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  useEffect(() => {
    const flat = ordered.flat;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, flat.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
      } else if (e.key === 'Enter') {
        if (activeIndex >= 0 && flat[activeIndex]) {
          e.preventDefault();
          e.stopPropagation();
          const item = flat[activeIndex];
          const { to, state } = buildRoute(item, item.group);
          onClose?.();
          navigate(to, state ? { state } : undefined);
        } else if (query.trim()) {
          e.preventDefault();
          onClose?.();
          navigate(`/news/search?q=${encodeURIComponent(query.trim())}`);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordered, activeIndex, query]);

  const trimmed = (query ?? '').trim();
  if (trimmed.length < 2) {
    return <EmptyHint>Search explainers, blog posts, radar signals, and live news.</EmptyHint>;
  }

  const totalLocal = ordered.flat.length;
  if (totalLocal === 0 && !isLoading) {
    return (
      <Results>
        <EmptyHint>
          No matches yet.{' '}
          <SeeAllButton
            type="button"
            onClick={() => { onClose?.(); navigate(`/news/search?q=${encodeURIComponent(trimmed)}`); }}
          >
            Search news for "{trimmed}" →
          </SeeAllButton>
        </EmptyHint>
      </Results>
    );
  }

  let runningIndex = -1;

  return (
    <Results id="search-results" ref={containerRef} aria-label="Search results">
      {ordered.groups.map(({ key, items }) => {
        if (items.length === 0) {
          if (key === 'news' && isLoading) {
            return (
              <Group key={key}>
                <GroupLabel>{GROUP_META[key].label}</GroupLabel>
                <EmptyHint style={{ fontSize: '0.9rem' }}>Searching…</EmptyHint>
              </Group>
            );
          }
          return null;
        }
        return (
          <Group key={key}>
            <GroupLabel id={`search-group-${key}`}>{GROUP_META[key].label}</GroupLabel>
            <ResultList aria-labelledby={`search-group-${key}`}>
              {items.map((item) => {
                runningIndex += 1;
                const idx = runningIndex;
                const { to, state } = buildRoute(item, key);
                return (
                  <ResultItem key={`${key}-${item.id}`}>
                    <ResultLink
                      to={to}
                      state={state}
                      $active={activeIndex === idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => onClose?.()}
                    >
                      <ResultTitle>{item.title}</ResultTitle>
                      {item.excerpt && <ResultExcerpt>{item.excerpt}</ResultExcerpt>}
                    </ResultLink>
                  </ResultItem>
                );
              })}
            </ResultList>
            <SeeAll to={GROUP_META[key].seeAll} onClick={() => onClose?.()}>
              See all →
            </SeeAll>
          </Group>
        );
      })}
    </Results>
  );
};

export default GlobalSearchResults;
