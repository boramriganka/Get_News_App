import React, { useState } from 'react';
import styled from 'styled-components';
import SignalCard from './SignalCard';
import { signalById, signalPostByCluster } from '../../radar/radarData';

const Group = styled.div`
  margin-bottom: 0.5rem;
`;

const ClusterBar = styled.div`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-top: 1.5rem;

  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.border};
  }
`;

const RelatedToggle = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  padding: 0.9rem 0;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const RelatedList = styled.div`
  border-left: 2px solid ${({ theme }) => theme.border};
  padding-left: 1.25rem;
`;

const ClusterGroup = ({ cluster, onTagClick }) => {
  const [expanded, setExpanded] = useState(false);
  const members = cluster.memberIds.map((id) => signalById.get(id)).filter(Boolean);
  if (members.length === 0) return null;

  const lead = members.find((s) => s.id === cluster.leadId) || members[0];
  const rest = members.filter((s) => s.id !== lead.id);
  const notePost = signalPostByCluster.get(cluster.id);

  return (
    <Group>
      {cluster.size > 1 && (
        <ClusterBar>
          Cluster · {cluster.size} stories · {cluster.sources.length} source{cluster.sources.length === 1 ? '' : 's'}
        </ClusterBar>
      )}
      <SignalCard signal={lead} notePost={notePost} onTagClick={onTagClick} />
      {rest.length > 0 && (
        <>
          <RelatedToggle onClick={() => setExpanded((v) => !v)}>
            {expanded ? '− Hide' : `+ ${rest.length}`} related {rest.length === 1 ? 'story' : 'stories'}
          </RelatedToggle>
          {expanded && (
            <RelatedList>
              {rest.map((signal) => (
                <SignalCard key={signal.id} signal={signal} onTagClick={onTagClick} compact />
              ))}
            </RelatedList>
          )}
        </>
      )}
    </Group>
  );
};

export default ClusterGroup;
