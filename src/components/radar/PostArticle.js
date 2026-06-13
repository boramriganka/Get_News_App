// Renders one generated post (signal note, briefing, deep dive…) from its
// block JSON. Shared by the post page and the daily digest view.

import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import BlockRenderer from './blocks/BlockRenderer';
import { POST_TYPE_LABELS, formatDate, radarConfig, topicLabel } from '../../radar/radarData';
import { suggestLabs } from '../../radar/labSuggestions';

const Kicker = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.4rem 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 1.5rem;

  strong {
    color: ${({ theme }) => theme.accent};
    font-weight: 500;
  }

  span {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const Title = styled.h1`
  font-size: clamp(2rem, 5vw, 3.6rem);
  font-weight: 460;
  line-height: 1.05;
  letter-spacing: -0.025em;
  margin-bottom: 1.25rem;
  max-width: 24ch;
`;

const Dek = styled.p`
  font-family: var(--font-read);
  font-style: italic;
  font-size: 1.25rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;
  max-width: 56ch;
`;

const Rule = styled.hr`
  border: none;
  height: 2px;
  width: 64px;
  background: ${({ theme }) => theme.accent};
  margin: 0 0 2rem;
`;

const ReviewBanner = styled.div`
  border: 1px solid ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.surface};
  padding: 1.1rem 1.4rem;
  margin-bottom: 2.5rem;
  max-width: 64ch;

  p {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.accent};
    line-height: 1.7;
  }

  small {
    display: block;
    font-family: var(--font-read);
    font-size: 0.95rem;
    text-transform: none;
    letter-spacing: 0;
    color: ${({ theme }) => theme.textSecondary};
    margin-top: 0.4rem;
  }
`;

const Disclosure = styled.div`
  margin-top: 3.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
  max-width: 64ch;

  p {
    font-family: var(--font-read);
    font-size: 0.95rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.textSecondary};
  }

  code {
    font-family: var(--font-mono);
    font-size: 0.8rem;
  }
`;

const LabRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 1.25rem;
`;

const LabChip = styled.span`
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.4rem 0.7rem;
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

const PostArticle = ({ post }) => {
  const blockText = (post.blocks || [])
    .map((b) => b.content || (Array.isArray(b.items) ? b.items.filter((i) => typeof i === 'string').join(' ') : ''))
    .join(' ');
  const labs = suggestLabs({ title: post.title, tags: post.tags || [], extra: blockText });
  const provenance = post.autoPublished
    ? 'auto-published after passing the safety gate'
    : post.status === 'published'
      ? 'approved by a human'
      : 'awaiting human review';

  return (
    <article>
      <Kicker>
        <strong>{POST_TYPE_LABELS[post.type] || post.type}</strong>
        <span>{formatDate(post.publishedAt || post.createdAt)}</span>
        {(post.tags || []).slice(0, 4).map((tag) => <span key={tag}>{topicLabel(tag)}</span>)}
      </Kicker>

      <Title>{post.title}</Title>
      <Dek>{post.dek}</Dek>
      <Rule />

      {post.status === 'needsReview' && (
        <ReviewBanner>
          <p>Draft — awaiting human review</p>
          {post.reviewReasons?.length > 0 && (
            <small>Held because: {post.reviewReasons.join('; ')}</small>
          )}
        </ReviewBanner>
      )}

      <BlockRenderer blocks={post.blocks} />

      {labs.length > 0 && (
        <LabRow>
          {labs.map((lab) => (
            <LabChip key={lab.id}>
              {lab.status === 'live' && lab.href
                ? <Link to={lab.href}>{lab.title}</Link>
                : <>{lab.title} <em>· planned lab</em></>}
            </LabChip>
          ))}
        </LabRow>
      )}

      {post.generated && (
        <Disclosure>
          <p>
            {radarConfig.identity.disclosure} This {POST_TYPE_LABELS[post.type]?.toLowerCase() || 'post'} was
            drafted by <code>{post.generator}</code> and {provenance}.
          </p>
        </Disclosure>
      )}
    </article>
  );
};

export default PostArticle;
