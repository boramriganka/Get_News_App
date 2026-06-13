// Daily and weekly digests. The daily view renders the latest published
// briefing post (pipeline-generated); when none exists yet it falls back to
// a view computed from the stored signals. The weekly view is always
// computed client-side from the last 7 days of signals.

import React from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import PostArticle from './PostArticle';
import {
  clustersWithinDays,
  latestBriefing,
  signalById,
  signalsWithinDays,
  sourceName,
  topicLabel,
} from '../../radar/radarData';

const Page = styled.div`
  max-width: 760px;
  margin: 0 auto;
  padding: 3.5rem 1.5rem 2rem;
`;

const BackLink = styled(Link)`
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Tabs = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-bottom: 3rem;
`;

const Tab = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.6rem 1rem;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.text : theme.border)};
  background: ${({ theme, $active }) => ($active ? theme.text : 'none')};
  color: ${({ theme, $active }) => ($active ? theme.body : theme.textSecondary)};
`;

const Title = styled.h1`
  font-size: clamp(2rem, 5vw, 3.4rem);
  font-weight: 460;
  letter-spacing: -0.025em;
  line-height: 1.05;
  margin-bottom: 1.25rem;
`;

const Lede = styled.p`
  font-family: var(--font-read);
  font-style: italic;
  font-size: 1.2rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2.5rem;
  max-width: 56ch;
`;

const GroupLabel = styled.h2`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin: 2.5rem 0 0.75rem;
`;

const Row = styled.div`
  padding: 0.9rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  a {
    font-family: var(--font-serif);
    font-size: 1.15rem;
    font-weight: 500;
    line-height: 1.25;
    color: ${({ theme }) => theme.text};
    transition: color 0.2s;

    &:hover {
      color: ${({ theme }) => theme.accent};
    }
  }

  small {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.64rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    margin-top: 0.35rem;
  }
`;

const Empty = styled.p`
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.3rem;
  opacity: 0.5;
  padding: 2rem 0;
`;

const ComputedDigest = ({ days, title, lede }) => {
  const windowClusters = clustersWithinDays(days);
  const windowSignals = signalsWithinDays(days);

  const beats = new Map();
  for (const s of windowSignals) for (const t of s.tags) beats.set(t, (beats.get(t) || 0) + 1);
  const topBeats = [...beats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <Title>{title}</Title>
      <Lede>{lede}</Lede>
      {windowClusters.length === 0 ? (
        <Empty>Nothing in this window yet — the radar will fill it in.</Empty>
      ) : (
        <>
          <GroupLabel>Top clusters · last {days === 1 ? '24 hours' : `${days} days`}</GroupLabel>
          {windowClusters.slice(0, 10).map((cluster) => {
            const lead = signalById.get(cluster.leadId);
            if (!lead) return null;
            return (
              <Row key={cluster.id}>
                <a href={lead.url} target="_blank" rel="noopener noreferrer">{cluster.title}</a>
                <small>
                  {sourceName(lead.source)} · {cluster.size} {cluster.size === 1 ? 'story' : 'stories'} · importance {cluster.importance}
                  {cluster.tags.length > 0 && ` · ${cluster.tags.slice(0, 3).map(topicLabel).join(', ')}`}
                </small>
              </Row>
            );
          })}
          {topBeats.length > 0 && (
            <>
              <GroupLabel>Activity by beat</GroupLabel>
              {topBeats.map(([tag, count]) => (
                <Row key={tag}>
                  <small style={{ marginTop: 0 }}>{topicLabel(tag)} — {count} signal{count === 1 ? '' : 's'}</small>
                </Row>
              ))}
            </>
          )}
        </>
      )}
    </>
  );
};

const DigestPage = () => {
  const { period } = useParams();
  const weekly = period === 'weekly';

  return (
    <Page>
      <BackLink to="/radar">Back to the radar</BackLink>
      <Tabs>
        <Tab to="/radar/digest/daily" $active={!weekly}>Daily</Tab>
        <Tab to="/radar/digest/weekly" $active={weekly}>Weekly</Tab>
      </Tabs>

      {weekly ? (
        <ComputedDigest
          days={7}
          title="Weekly digest"
          lede="The last seven days of the signal stream, grouped and ranked — clusters first, then where the activity concentrated."
        />
      ) : latestBriefing ? (
        <PostArticle post={latestBriefing} />
      ) : (
        <ComputedDigest
          days={1}
          title="Daily briefing"
          lede="No published briefing yet — this is the live view of the last 24 hours. The pipeline publishes a reviewed-or-gated briefing once a day."
        />
      )}
    </Page>
  );
};

export default DigestPage;
