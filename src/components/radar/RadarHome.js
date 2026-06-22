// Tech Radar: the fast, semi-automated half of the site. Shows the live
// signal stream (clustered, scored, filterable), published notes, and the
// digests. Data is whatever the pipeline last committed — see docs/STRATEGY.md.

import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import ClusterGroup from './ClusterGroup';
import {
  POST_TYPE_LABELS,
  clusters,
  latestBriefing,
  meta,
  publishedPosts,
  queuedPosts,
  radarConfig,
  signals,
  sourceName,
  timeAgo,
} from '../../radar/radarData';
import { useRobotsMeta } from '../../hooks/useRobotsMeta';

const Page = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
`;

const Hero = styled.section`
  padding: 4.5rem 0 2.5rem;
`;

const HeroLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1.5rem;

  span {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const HeroTitle = styled.h1`
  font-size: clamp(2.6rem, 6vw, 5rem);
  font-weight: 460;
  line-height: 1.02;
  letter-spacing: -0.03em;
  margin-bottom: 1.5rem;

  em {
    font-style: italic;
    color: ${({ theme }) => theme.accent};
  }
`;

const HeroDek = styled.p`
  font-family: var(--font-read);
  font-size: 1.15rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 56ch;
`;

const SeededNotice = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  border: 1px dashed ${({ theme }) => theme.accent};
  padding: 0.8rem 1rem;
  margin-top: 1.5rem;
  max-width: 64ch;
  line-height: 1.7;
`;

const StatStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  padding: 1rem 0;
  border-top: 1px solid ${({ theme }) => theme.border};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};

  b {
    color: ${({ theme }) => theme.text};
    font-weight: 500;
  }
`;

const DigestStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 2rem 0 0;
`;

const DigestLink = styled(Link)`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.65rem 1rem;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  transition: all 0.2s;

  span {
    color: ${({ theme }) => theme.accent};
  }

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
  }
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 4rem;
  margin: 3rem 0 2rem;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }
`;

const SectionTitle = styled.h2`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  padding-bottom: 0.9rem;
  border-bottom: 2px solid ${({ theme }) => theme.text};
  margin-bottom: 0.5rem;
`;

const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const FilterChip = styled.button.withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  background: ${({ theme, $active }) => ($active ? theme.text : 'none')};
  border: 1px solid ${({ theme, $active }) => ($active ? theme.text : theme.border)};
  color: ${({ theme, $active }) => ($active ? theme.body : theme.textSecondary)};
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.35rem 0.7rem;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const SourceSelect = styled.select`
  margin-left: auto;
  background: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.05em;
  padding: 0.4rem 0.6rem;
  cursor: pointer;
`;

const EmptyState = styled.p`
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.3rem;
  opacity: 0.5;
  padding: 3rem 0;
`;

const NoteList = styled.div`
  display: flex;
  flex-direction: column;
`;

const NoteRow = styled(Link)`
  display: block;
  padding: 1.1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  small {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.accent};
    margin-bottom: 0.4rem;

    span {
      color: ${({ theme }) => theme.textSecondary};
    }
  }

  strong {
    font-family: var(--font-serif);
    font-size: 1.05rem;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: -0.01em;
    color: ${({ theme }) => theme.text};
    transition: color 0.2s;
  }

  &:hover strong {
    color: ${({ theme }) => theme.accent};
  }
`;

const SideNote = styled.p`
  font-family: var(--font-read);
  font-size: 0.92rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 1.25rem;
`;

const RadarHome = () => {
  useRobotsMeta('noindex, nofollow');
  const [activeTopic, setActiveTopic] = useState(null);
  const [activeSource, setActiveSource] = useState('all');

  const presentTopics = useMemo(() => {
    const counts = new Map();
    for (const s of signals) for (const t of s.tags) counts.set(t, (counts.get(t) || 0) + 1);
    return radarConfig.topics.filter((t) => counts.has(t.id));
  }, []);

  const presentSources = useMemo(
    () => [...new Set(signals.map((s) => s.source))],
    []
  );

  const visibleClusters = useMemo(() => clusters.filter((c) => {
    if (activeTopic && !c.tags.includes(activeTopic)) return false;
    if (activeSource !== 'all' && !c.sources.includes(activeSource)) return false;
    return true;
  }), [activeTopic, activeSource]);

  const notes = publishedPosts.slice(0, 10);

  return (
    <Page>
      <Hero>
        <HeroLabel>
          Tech Radar <span>· fetches every 20 minutes · publishes selectively</span>
        </HeroLabel>
        <HeroTitle>
          Live <em>signals,</em> human judgment.
        </HeroTitle>
        <HeroDek>{radarConfig.identity.dek}</HeroDek>
        {meta.seeded && (
          <SeededNotice>
            Curated starter set — real stories, hand-picked. The scheduled pipeline replaces this
            with live signals after its first run.
          </SeededNotice>
        )}
        <DigestStrip>
          <DigestLink to="/radar/digest/daily">
            Daily briefing {latestBriefing && <span>· {latestBriefing.digestDate}</span>}
          </DigestLink>
          <DigestLink to="/radar/digest/weekly">Weekly digest</DigestLink>
          <DigestLink to="/radar/queue">
            Editorial queue {queuedPosts.length > 0 && <span>· {queuedPosts.length}</span>}
          </DigestLink>
        </DigestStrip>
      </Hero>

      <StatStrip>
        <span><b>{signals.length}</b> signals stored</span>
        <span><b>{clusters.length}</b> story clusters</span>
        <span><b>{publishedPosts.length}</b> published notes</span>
        {meta.updatedAt && <span>updated <b>{timeAgo(meta.updatedAt)}</b></span>}
      </StatStrip>

      <Columns>
        <div>
          <SectionTitle>Signal stream</SectionTitle>
          <FilterRow>
            <FilterChip $active={!activeTopic} onClick={() => setActiveTopic(null)}>
              All topics
            </FilterChip>
            {presentTopics.map((topic) => (
              <FilterChip
                key={topic.id}
                $active={activeTopic === topic.id}
                onClick={() => setActiveTopic(activeTopic === topic.id ? null : topic.id)}
              >
                {topic.label}
              </FilterChip>
            ))}
            <SourceSelect value={activeSource} onChange={(e) => setActiveSource(e.target.value)} aria-label="Filter by source">
              <option value="all">All sources</option>
              {presentSources.map((id) => (
                <option key={id} value={id}>{sourceName(id)}</option>
              ))}
            </SourceSelect>
          </FilterRow>

          {visibleClusters.length === 0 ? (
            <EmptyState>
              {signals.length === 0
                ? 'The radar has not ingested anything yet. The first scheduled run will populate this stream.'
                : 'Nothing on this beat right now. Widen the filters.'}
            </EmptyState>
          ) : (
            visibleClusters.map((cluster) => (
              <ClusterGroup
                key={cluster.id}
                cluster={cluster}
                onTagClick={(tag) => setActiveTopic(tag)}
              />
            ))
          )}
        </div>

        <aside>
          <SectionTitle>Published notes</SectionTitle>
          <NoteList>
            {notes.length === 0 && <SideNote>Nothing published yet.</SideNote>}
            {notes.map((post) => (
              <NoteRow key={post.id} to={`/radar/post/${post.id}`}>
                <small>
                  {POST_TYPE_LABELS[post.type] || post.type}
                  {' '}<span>· {timeAgo(post.publishedAt || post.createdAt)}{post.autoPublished ? ' · auto' : ''}</span>
                </small>
                <strong>{post.title}</strong>
              </NoteRow>
            ))}
          </NoteList>
          <SideNote>
            Short signal notes and the daily briefing can publish automatically when they pass the
            safety gate — source-linked, no copied text, no risky claims. Everything else waits in
            the editorial queue for a human.
          </SideNote>
        </aside>
      </Columns>
    </Page>
  );
};

export default RadarHome;
