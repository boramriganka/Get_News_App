import React, { useMemo, useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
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

const ResultRow = styled.button.withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  width: 100%;
  text-align: left;
  background: ${({ theme, $active }) => ($active ? `${theme.border}55` : 'none')};
  border: none;
  border-left: 3px solid ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  padding: 0.85rem 1rem;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.15s;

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

const SeeAll = styled.button`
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
  news: { label: 'In the news', seeAll: '/news/search' },
  explainer: { label: 'Explainers', seeAll: '/' },
  blog: { label: 'Blog posts', seeAll: '/blog' },
  radar: { label: 'Radar signals', seeAll: '/studio' },
};

const GlobalSearchResults = ({ query, onClose }) => {
  const navigate = useNavigate();
  const { localResults, newsResults, isLoading } = useGlobalSearch(query);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);

  // Flat, ordered list used for keyboard navigation. Order matches render order.
  const ordered = useMemo(() => {
    const groups = [
      { key: 'news', items: newsResults },
      { key: 'explainer', items: localResults.explainers },
      { key: 'blog', items: localResults.blog },
      { key: 'radar', items: localResults.radar },
    ];
    const flat = [];
    groups.forEach(({ key, items }) => items.forEach((item) => flat.push({ ...item, group: key })));
    return { groups, flat };
  }, [newsResults, localResults]);

  // Reset highlight whenever the result set changes.
  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const go = (item) => {
    if (!item) return;
    onClose?.();
    if (item.type === 'news') {
      navigate(`/news/article/${encodeURIComponent(item.title)}`, { state: { article: item.article } });
    } else {
      navigate(item.route);
    }
  };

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
          go(flat[activeIndex]);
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
          <SeeAll as="span" onClick={() => { onClose?.(); navigate(`/news/search?q=${encodeURIComponent(trimmed)}`); }}>
            Search news for "{trimmed}" →
          </SeeAll>
        </EmptyHint>
      </Results>
    );
  }

  let runningIndex = -1;

  return (
    <Results ref={containerRef} role="listbox" aria-label="Search results">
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
            <GroupLabel>{GROUP_META[key].label}</GroupLabel>
            {items.map((item) => {
              runningIndex += 1;
              const idx = runningIndex;
              return (
                <ResultRow
                  key={`${key}-${item.id}`}
                  role="option"
                  aria-selected={activeIndex === idx}
                  $active={activeIndex === idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => go({ ...item, group: key })}
                >
                  <ResultTitle>{item.title}</ResultTitle>
                  {item.excerpt && <ResultExcerpt>{item.excerpt}</ResultExcerpt>}
                </ResultRow>
              );
            })}
            <SeeAll onClick={() => { onClose?.(); navigate(GROUP_META[key].seeAll); }}>
              See all →
            </SeeAll>
          </Group>
        );
      })}
    </Results>
  );
};

export default GlobalSearchResults;
