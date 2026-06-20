import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

// ── Styled components (PRD §5.6) ──────────────────────────────────────────────

const BridgeCard = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 2px;
  padding: 1.25rem 1.5rem;
  margin: 2rem 0;
  background: ${({ theme }) => theme.paperSoft};
  position: relative;
`;

const BridgeSide = styled.div`
  padding: 0.5rem 0;
`;

const SideLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textFaint};
  margin-bottom: 0.4rem;
`;

const SideLabelRule = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 0.6rem;
`;

const NewsHeadline = styled.a`
  display: block;
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.2;
  color: ${({ theme }) => theme.ink};
  margin-bottom: 0.3rem;
  transition: color var(--dur-fast) var(--ease-out);

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const ExplainerHeadline = styled(Link)`
  display: block;
  font-family: var(--font-serif);
  font-size: var(--text-base);
  font-weight: 500;
  line-height: 1.25;
  color: ${({ theme }) => theme.ink};
  margin-bottom: 0.3rem;
  transition: color var(--dur-fast) var(--ease-out);

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const BridgeMeta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  letter-spacing: 0.04em;
`;

// Animated vertical rule connector — extends on hover/focus-within/touch (PRD §5.6)
const ConnectorWrap = styled.div`
  display: flex;
  align-items: center;
  padding: 0.25rem 0;
  overflow: hidden;
`;

const ConnectorLine = styled.div`
  width: 1px;
  background: ${({ theme }) => theme.border};
  height: 0;
  transition: height var(--dur-base) var(--ease-out);
  margin: 0 1.5rem;

  ${BridgeCard}:hover &,
  ${BridgeCard}:focus-within & {
    height: 24px;
  }
`;

const FeedbackRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 0.75rem;
`;

const FeedbackBtn = styled.button`
  background: none;
  border: none;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  letter-spacing: 0.04em;
  transition: color var(--dur-fast) var(--ease-out);

  &:hover { color: ${({ theme }) => theme.textSecondary}; }
`;

// ── Component ─────────────────────────────────────────────────────────────────

const ContextBridge = ({ bridge }) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const { newsStory, explainer } = bridge;

  return (
    <BridgeCard>
      {/* News side */}
      <BridgeSide>
        <SideLabel>What is happening</SideLabel>
        <SideLabelRule />
        <NewsHeadline
          href={newsStory.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            /* analytics: newsClicks++ */
          }}
        >
          {newsStory.headline}
        </NewsHeadline>
        <BridgeMeta>{newsStory.source}</BridgeMeta>
      </BridgeSide>

      {/* Animated connector */}
      <ConnectorWrap aria-hidden="true">
        <ConnectorLine />
      </ConnectorWrap>

      {/* Explainer side */}
      <BridgeSide>
        <SideLabel>Understand it</SideLabel>
        <SideLabelRule />
        <ExplainerHeadline
          to={`/explained/${explainer.slug}`}
          onClick={() => {
            /* analytics: explainerClicks++ */
          }}
        >
          {explainer.headline}
        </ExplainerHeadline>
        <BridgeMeta>
          Journal Explainer · {explainer.readMinutes} min read
        </BridgeMeta>
      </BridgeSide>

      {/* Dismiss feedback */}
      <FeedbackRow>
        <FeedbackBtn
          type="button"
          aria-label="Report this connection as not relevant"
          onClick={() => setDismissed(true)}
        >
          Not relevant?
        </FeedbackBtn>
      </FeedbackRow>
    </BridgeCard>
  );
};

export default ContextBridge;
