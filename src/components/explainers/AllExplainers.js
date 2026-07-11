import React, { useMemo } from 'react';
import styled from 'styled-components';
import { Link, useSearchParams } from 'react-router-dom';
import allExplainers, { explainerCategory } from '../../explainers/index';
import { CATEGORIES } from '../../explainers/categories';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

// Sort options. Keys are stored in the URL (?sort=…) so a filtered/sorted
// view is shareable and survives reload — part of the "no hidden state" UX.
const SORTS = {
  newest:  { label: 'Newest',       fn: (a, b) => b.publishedAt.localeCompare(a.publishedAt) },
  oldest:  { label: 'Oldest',       fn: (a, b) => a.publishedAt.localeCompare(b.publishedAt) },
  shortest:{ label: 'Reading time', fn: (a, b) => a.readingTime - b.readingTime },
  az:      { label: 'Title A–Z',    fn: (a, b) => a.title.localeCompare(b.title) },
};
const DEFAULT_SORT = 'newest';

const Page = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 3rem 1.5rem 5rem;
`;

const Breadcrumb = styled.div`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;

  a {
    color: ${({ theme }) => theme.accent};
    &:hover { text-decoration: underline; }
  }
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-size: var(--text-4xl);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.05;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 0.75rem;
`;

const Sub = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-lg);
  font-style: italic;
  color: ${({ theme }) => theme.textMuted};
  margin: 0 0 2.5rem;
`;

const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.25rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const SearchInput = styled.input`
  width: 100%;
  font-family: var(--font-sans);
  font-size: var(--text-base);
  padding: 0.7rem 0.9rem;
  background: ${({ theme }) => theme.paperSoft};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.ink};

  &::placeholder { color: ${({ theme }) => theme.textFaint}; }
  &:focus-visible { border-color: ${({ theme }) => theme.accent}; }
`;

const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
`;

const Chip = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.05em;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  cursor: pointer;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  background: ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.body : theme.textSecondary)};
  transition: border-color var(--dur-fast) var(--ease-out),
              background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover:not([aria-pressed="true"]) {
    border-color: ${({ theme }) => theme.borderStrong};
    color: ${({ theme }) => theme.ink};
  }

  span { opacity: 0.6; margin-left: 0.35rem; }
`;

const SortRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const Count = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
`;

const SortControl = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};

  select {
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    text-transform: none;
    letter-spacing: normal;
    padding: 0.4rem 0.6rem;
    background: ${({ theme }) => theme.paperSoft};
    color: ${({ theme }) => theme.ink};
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: 6px;
    cursor: pointer;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
  margin-top: 1.5rem;
`;

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  padding: 1.4rem 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background var(--dur-fast) var(--ease-out);

  &:hover { background: ${({ theme }) => theme.surface}; }
`;

const CardCat = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.5rem;
`;

const CardTitle = styled.h2`
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 0.4rem;
  line-height: 1.2;
`;

const CardPromise = styled.p`
  font-family: var(--font-read);
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textMuted};
  line-height: 1.5;
  margin: 0 0 0.9rem;
  flex-grow: 1;
`;

const CardMeta = styled.div`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textFaint};
`;

const Empty = styled.div`
  text-align: center;
  padding: 5rem 1rem;

  p {
    font-family: var(--font-serif);
    font-style: italic;
    font-size: 1.4rem;
    color: ${({ theme }) => theme.textMuted};
    margin: 0 0 1rem;
  }
`;

const ClearBtn = styled.button`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  background: none;
  border: 1px solid ${({ theme }) => theme.accent};
  border-radius: 999px;
  padding: 0.4rem 0.9rem;
  cursor: pointer;

  &:hover { background: ${({ theme }) => theme.accent}; color: ${({ theme }) => theme.body}; }
`;

const AllExplainers = () => {
  const [params, setParams] = useSearchParams();
  const activeCat = params.get('category') || 'all';
  const sortKey = SORTS[params.get('sort')] ? params.get('sort') : DEFAULT_SORT;
  const query = params.get('q') || '';

  useDocumentTitle('All explainers');
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://journalofficial.com';
  usePageMeta({
    title: 'All explainers — Journal',
    description: 'Browse every Journal explainer. Filter by topic, sort, and search the full library.',
    canonical: `${origin}/explained`,
  });

  // Per-category counts for the chip labels.
  const counts = useMemo(() => {
    const c = { all: allExplainers.length };
    for (const cat of CATEGORIES) c[cat.id] = 0;
    for (const e of allExplainers) if (c[e.category] != null) c[e.category] += 1;
    return c;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExplainers
      .filter((e) => activeCat === 'all' || e.category === activeCat)
      .filter((e) =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        (e.promise || '').toLowerCase().includes(q)
      )
      .sort(SORTS[sortKey].fn);
  }, [activeCat, query, sortKey]);

  // Update one URL param, dropping defaults so shareable URLs stay clean.
  const patch = (key, value, defaultValue) => {
    const next = new URLSearchParams(params);
    if (!value || value === defaultValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtersActive = activeCat !== 'all' || query.trim() !== '';

  return (
    <Page>
      <Breadcrumb>
        <Link to="/">Explainers</Link> / All
      </Breadcrumb>

      <Title>All explainers</Title>
      <Sub>Every explainer in one place — filter by topic, sort, and search.</Sub>

      <Controls>
        <SearchInput
          type="search"
          value={query}
          onChange={(e) => patch('q', e.target.value, '')}
          placeholder="Search explainers…"
          aria-label="Search explainers by title"
        />

        <ChipRow role="group" aria-label="Filter by topic">
          <Chip
            type="button"
            $active={activeCat === 'all'}
            aria-pressed={activeCat === 'all'}
            onClick={() => patch('category', 'all', 'all')}
          >
            All <span>{counts.all}</span>
          </Chip>
          {CATEGORIES.filter((c) => counts[c.id] > 0).map((cat) => (
            <Chip
              key={cat.id}
              type="button"
              $active={activeCat === cat.id}
              aria-pressed={activeCat === cat.id}
              onClick={() => patch('category', cat.id, 'all')}
            >
              {cat.short} <span>{counts[cat.id]}</span>
            </Chip>
          ))}
        </ChipRow>

        <SortRow>
          <Count aria-live="polite">
            Showing {visible.length} of {allExplainers.length}
          </Count>
          <SortControl>
            Sort
            <select
              value={sortKey}
              onChange={(e) => patch('sort', e.target.value, DEFAULT_SORT)}
              aria-label="Sort explainers"
            >
              {Object.entries(SORTS).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </SortControl>
        </SortRow>
      </Controls>

      {visible.length > 0 ? (
        <Grid>
          {visible.map((e) => {
            const cat = explainerCategory(e);
            return (
              <Card key={e.slug} to={`/explained/${e.slug}`}>
                {cat && <CardCat>{cat.short}</CardCat>}
                <CardTitle>{e.title}</CardTitle>
                <CardPromise>{e.promise}</CardPromise>
                <CardMeta>{e.readingTime} min read</CardMeta>
              </Card>
            );
          })}
        </Grid>
      ) : (
        <Empty>
          <p>No explainers match your filters.</p>
          {filtersActive && (
            <ClearBtn type="button" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </ClearBtn>
          )}
        </Empty>
      )}
    </Page>
  );
};

export default AllExplainers;
