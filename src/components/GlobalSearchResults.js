import React, { useMemo, useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { useGlobalSearch } from '../hooks/useGlobalSearch';
import { readRecent } from '../hooks/useRecent';
import { getBySlug } from '../explainers';
import { CATEGORIES } from '../explainers/categories';
import { QUESTIONS } from '../explainers/discover';

const Results = styled.div`
  margin-top: 1.5rem;
`;

const Group = styled.div`
  margin-bottom: 2rem;
`;

const GroupLabel = styled.p`
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  font-weight: 500;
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
  font: 400 1rem/1.4 var(--font-read);
  color: ${({ theme }) => theme.textSecondary};
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const SeeAll = styled.button`
  background: none;
  border: none;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 560;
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

const Where = styled.span`
  font: 480 0.875rem/1.4 var(--font-sans);
  color: ${({ theme }) => theme.accent};
`;

const Mark = styled.mark`
  background: none;
  color: inherit;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.14em;
`;

const Start = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 2.2rem clamp(24px, 5vw, 72px);
  margin-top: 2rem;

  @media (max-width: 760px) { grid-template-columns: minmax(0, 1fr); }

  h2 { margin-bottom: 0.5rem; font: 560 0.9375rem/1.4 var(--font-sans); letter-spacing: 0; color: ${({ theme }) => theme.accent}; }
  ul { margin: 0; padding: 0; list-style: none; }
  li + li { border-top: 1px solid ${({ theme }) => theme.border}; }
  a { display: block; padding: 11px 0; font: 420 1.25rem/1.3 var(--font-serif); }
  a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.16em; }
  section + section { margin-top: 2rem; }
`;

const GROUP_META = {
  explainer: { label: 'Explainers and chapters' },
  blog: { label: 'Blog posts', seeAll: '/blog' },
  news: { label: 'In the news', seeAll: '/news/search' },
};

const Marked = ({ text, query }) => {
  const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.join('|')})`, 'gi')).map((part, i) => (i % 2 ? <Mark key={i}>{part}</Mark> : part));
};

const Browse = ({ onClose }) => {
  const recent = readRecent().map(getBySlug).filter(Boolean).slice(0, 4);
  const list = (items) => <ul>{items.map(([label, to]) => <li key={to}><Link to={to} onClick={onClose}>{label}</Link></li>)}</ul>;
  return (
    <Start>
      <section>
        <h2>Things people wonder about</h2>
        {list(QUESTIONS)}
      </section>
      <div>
        {recent.length > 0 && (
          <section>
            <h2>You were reading</h2>
            {list(recent.map((e) => [e.title, `/explained/${e.slug}`]))}
          </section>
        )}
        <section>
          <h2>Browse by topic</h2>
          {list(CATEGORIES.map((c) => [c.short, `/topic/${c.id}`]))}
        </section>
      </div>
    </Start>
  );
};

const GlobalSearchResults = ({ query, onClose }) => {
  const navigate = useNavigate();
  const { localResults, newsResults, isLoading } = useGlobalSearch(query);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listRef = useRef(null);

  // Flat, ordered list used for keyboard navigation. Order matches render order.
  const { groups, flat } = useMemo(() => {
    const all = [
      { key: 'explainer', items: localResults.explainers },
      { key: 'blog', items: localResults.blog },
      { key: 'news', items: newsResults },
    ];
    return { groups: all, flat: all.flatMap(({ items }) => items) };
  }, [newsResults, localResults]);

  useEffect(() => { setActiveIndex(-1); }, [query]);

  const trimmed = (query ?? '').trim();

  const go = (item) => {
    onClose?.();
    if (item.type === 'news') navigate(`/news/article/${encodeURIComponent(item.title)}`, { state: { article: item.article } });
    else navigate(item.route);
  };

  const latest = useRef(null);
  latest.current = (e) => {
    if (e.isComposing || trimmed.length < 2) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(-1, Math.min(i + (e.key === 'ArrowDown' ? 1 : -1), flat.length - 1)));
    } else if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      // With nothing picked, Enter opens the best match, which is the first one.
      const item = flat[Math.max(activeIndex, 0)];
      if (item) { e.preventDefault(); go(item); }
    }
  };
  useEffect(() => {
    const onKeyDown = (e) => latest.current(e);
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  if (trimmed.length < 2) return <Browse onClose={onClose} />;

  if (flat.length === 0 && !isLoading) {
    return (
      <>
        <EmptyHint role="status">Nothing here for &ldquo;{trimmed}&rdquo;. Try a plainer word, or start from one of these.</EmptyHint>
        <Browse onClose={onClose} />
      </>
    );
  }

  let at = -1;
  return (
    <Results ref={listRef}>
      <div role="listbox" aria-label="Search results">
        {groups.filter(({ items }) => items.length).map(({ key, items }) => (
          <Group key={key} role="group" aria-label={GROUP_META[key].label}>
            <GroupLabel aria-hidden="true">{GROUP_META[key].label}</GroupLabel>
            {items.map((item) => {
              at += 1;
              const i = at;
              return (
                <ResultRow
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === i}
                  $active={activeIndex === i}
                  onClick={() => go(item)}
                >
                  {item.where && <Where>{item.where}</Where>}
                  <ResultTitle><Marked text={item.title} query={trimmed} /></ResultTitle>
                  {item.excerpt && <ResultExcerpt>{item.excerpt}</ResultExcerpt>}
                </ResultRow>
              );
            })}
          </Group>
        ))}
      </div>
      {isLoading && <EmptyHint role="status">Looking through the news too</EmptyHint>}
      <SeeAll type="button" onClick={() => { onClose?.(); navigate(`/news/search?q=${encodeURIComponent(trimmed)}`); }}>Search the news for &ldquo;{trimmed}&rdquo;</SeeAll>
    </Results>
  );
};

export default GlobalSearchResults;
