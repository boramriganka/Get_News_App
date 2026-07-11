import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import allExplainers from '../../explainers/index';
import { getCategory } from '../../explainers/categories';
import { selectFollowedTopics, selectFollowedPublications } from '../../store/followSlice';
import { getPreviousVisit } from '../../utils/lastVisit';
import { publicationId } from '../../utils/publication';

// "Since your last visit" (PRD §9.6). Returning-reader summary shown on the
// homepage and Library home. Surfaces only genuinely new, followed content:
// new explainers in followed topics and new stories from followed publications.
// Renders nothing on first visit or when there is nothing meaningful to show —
// no placeholder. Computed client-side after mount (depends on localStorage),
// so the server and first client render both produce null (no hydration drift).

const Section = styled.section`
  margin: 0 0 3rem;
  padding: 1.5rem 0 0;
  border-top: 2px solid ${({ theme }) => theme.ink};
`;

const Heading = styled.h2`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0 0 0.75rem;
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const Item = styled.li`
  border-top: 1px solid ${({ theme }) => theme.border};
  &:first-child { border-top: none; }
`;

const ItemLink = styled(Link)`
  display: block;
  padding: 0.85rem 0;

  &:hover h3, &:focus-visible h3 { color: ${({ theme }) => theme.accent}; }
`;

const Kind = styled.span`
  display: block;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.25rem;
`;

const ItemTitle = styled.h3`
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 500;
  line-height: 1.25;
  color: ${({ theme }) => theme.ink};
  margin: 0;
  transition: color var(--dur-fast) var(--ease-out);
`;

const MAX_ITEMS = 6;

const SinceYourLastVisit = () => {
  const followedTopics = useSelector(selectFollowedTopics);
  const followedPubs = useSelector(selectFollowedPublications);
  const customNews = useSelector((s) => s.CustomSearch?.customNews);
  const techNews = useSelector((s) => s.FetchTech?.techNews);
  const categoryNews = useSelector((s) => s.CategoryNews?.categoryNews);

  // Flatten and de-dupe whatever news happens to be in the store.
  const news = useMemo(() => {
    const combined = [
      ...(Array.isArray(customNews) ? customNews : []),
      ...(Array.isArray(techNews) ? techNews : []),
      ...Object.values(categoryNews || {})
        .flat()
        .filter((a) => a && typeof a === 'object'),
    ];
    const seen = new Set();
    return combined.filter((a) => {
      if (!a?.url || seen.has(a.url)) return false;
      seen.add(a.url);
      return true;
    });
  }, [customNews, techNews, categoryNews]);

  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const since = getPreviousVisit();
    if (!since) {
      setUpdates([]);
      return; // first visit — nothing to compare against
    }

    const out = [];

    // New explainers in followed topics.
    const topicSet = new Set(followedTopics);
    if (topicSet.size) {
      for (const e of allExplainers) {
        const t = e.publishedAt ? new Date(e.publishedAt).getTime() : 0;
        if (topicSet.has(e.category) && t > since) {
          out.push({
            key: `ex-${e.slug}`,
            kind: 'New explainer',
            context: getCategory(e.category)?.short || e.category,
            title: e.title,
            to: `/explained/${e.slug}`,
            state: undefined,
            time: t,
          });
        }
      }
    }

    // New stories from followed publications.
    const pubSet = new Set(followedPubs);
    if (pubSet.size) {
      for (const a of news) {
        const t = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        if (pubSet.has(publicationId(a.source)) && t > since) {
          out.push({
            key: `st-${a.url}`,
            kind: 'New story',
            context: a.source?.name || '',
            title: a.title,
            to: `/news/article/${encodeURIComponent(a.title)}`,
            state: { article: a },
            time: t,
          });
        }
      }
    }

    out.sort((x, y) => y.time - x.time);
    setUpdates(out.slice(0, MAX_ITEMS));
  }, [followedTopics, followedPubs, news]);

  if (updates.length === 0) return null;

  return (
    <Section aria-labelledby="since-last-visit-heading">
      <Heading id="since-last-visit-heading">Since your last visit</Heading>
      <List>
        {updates.map((u) => (
          <Item key={u.key}>
            <ItemLink to={u.to} state={u.state}>
              <Kind>{u.context ? `${u.kind} · ${u.context}` : u.kind}</Kind>
              <ItemTitle>{u.title}</ItemTitle>
            </ItemLink>
          </Item>
        ))}
      </List>
    </Section>
  );
};

export default SinceYourLastVisit;
