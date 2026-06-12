import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { timeAgo, topicLabel } from '../../radar/radarData';
import { suggestLabs } from '../../radar/labSuggestions';

const Card = styled.article`
  padding: 1.5rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.7rem;

  strong {
    color: ${({ theme }) => theme.accent};
    font-weight: 500;
  }
`;

const Title = styled.a`
  display: block;
  font-family: var(--font-serif);
  font-size: 1.45rem;
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.015em;
  color: ${({ theme }) => theme.text};
  max-width: 40ch;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Snippet = styled.p`
  font-family: var(--font-read);
  font-size: 1.02rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 62ch;
  margin-top: 0.6rem;
`;

const FooterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
  margin-top: 0.9rem;
`;

const TagChip = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.textSecondary};
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.3rem 0.6rem;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
  }
`;

const Meter = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.textSecondary};

  i {
    display: inline-block;
    width: 56px;
    height: 4px;
    background: ${({ theme }) => theme.border};
    position: relative;

    &::after {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: ${({ $value }) => Math.round($value * 100)}%;
      background: ${({ theme }) => theme.accent};
    }
  }
`;

const SmallLink = styled.a`
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};

  &:hover {
    opacity: 0.7;
  }
`;

const NoteLink = styled(Link)`
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  border-bottom: 1px solid ${({ theme }) => theme.accent};

  &:hover {
    opacity: 0.7;
  }
`;

const LabChip = styled.span`
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.3rem 0.6rem;
  border: 1px dashed ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.accent};

  a {
    color: inherit;
    border-bottom: 1px solid currentColor;
  }

  em {
    font-style: normal;
    opacity: 0.65;
  }
`;

const WhyLine = styled.p`
  font-family: var(--font-read);
  font-style: italic;
  font-size: 0.98rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.text};
  max-width: 60ch;
  margin-top: 0.7rem;
  padding-left: 0.9rem;
  border-left: 2px solid ${({ theme }) => theme.accent};
`;

const SignalCard = ({ signal, notePost, onTagClick, compact = false }) => {
  const labs = suggestLabs({ title: signal.title, tags: signal.tags, extra: signal.rawSnippet });
  const whyItMatters = notePost?.blocks?.find((b) => b.type === 'whyItMatters')?.items?.[0];

  return (
    <Card>
      <MetaRow>
        <strong>{signal.sourceName}</strong>
        <span>{timeAgo(signal.publishedAt)}</span>
        {signal.author && <span>{signal.author}</span>}
        {signal.externalScore != null && <span>{signal.externalScore} points</span>}
      </MetaRow>

      <Title href={signal.url} target="_blank" rel="noopener noreferrer">
        {signal.title}
      </Title>

      {!compact && signal.summary && <Snippet>{signal.summary}</Snippet>}
      {whyItMatters && <WhyLine>{whyItMatters}</WhyLine>}

      <FooterRow>
        <Meter $value={signal.importanceScore}>
          <i />
          {signal.importanceScore.toFixed(2)}
        </Meter>
        {signal.tags.map((tag) => (
          <TagChip key={tag} onClick={() => onTagClick && onTagClick(tag)}>
            {topicLabel(tag)}
          </TagChip>
        ))}
        {signal.discussionUrl && (
          <SmallLink href={signal.discussionUrl} target="_blank" rel="noopener noreferrer">
            Discussion
          </SmallLink>
        )}
        {notePost && <NoteLink to={`/radar/post/${notePost.id}`}>Signal note</NoteLink>}
        {labs.map((lab) => (
          <LabChip key={lab.id}>
            {lab.status === 'live' && lab.href
              ? <Link to={lab.href}>{lab.title}</Link>
              : <>{lab.title} <em>· planned lab</em></>}
          </LabChip>
        ))}
      </FooterRow>
    </Card>
  );
};

export default SignalCard;
