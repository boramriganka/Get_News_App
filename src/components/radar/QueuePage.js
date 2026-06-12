// The editorial queue, public on purpose: drafts are clearly labeled as
// unreviewed machine output. Approval happens in the repo, not the browser —
// flip the status with the review CLI and push.

import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { POST_TYPE_LABELS, queuedPosts, timeAgo } from '../../radar/radarData';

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
  margin-bottom: 2.5rem;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Title = styled.h1`
  font-size: clamp(2rem, 5vw, 3.4rem);
  font-weight: 460;
  letter-spacing: -0.025em;
  margin-bottom: 1.25rem;
`;

const Lede = styled.p`
  font-family: var(--font-read);
  font-style: italic;
  font-size: 1.2rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 3rem;
  max-width: 56ch;
`;

const DraftRow = styled(Link)`
  display: block;
  padding: 1.4rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  small {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.accent};
    margin-bottom: 0.5rem;

    span {
      color: ${({ theme }) => theme.textSecondary};
    }
  }

  strong {
    font-family: var(--font-serif);
    font-size: 1.35rem;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -0.015em;
    color: ${({ theme }) => theme.text};
    transition: color 0.2s;
  }

  &:hover strong {
    color: ${({ theme }) => theme.accent};
  }

  p {
    font-family: var(--font-read);
    font-size: 0.95rem;
    color: ${({ theme }) => theme.textSecondary};
    margin-top: 0.5rem;
  }
`;

const Empty = styled.p`
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.3rem;
  opacity: 0.5;
  padding: 2rem 0;
`;

const HowTo = styled.div`
  margin-top: 3.5rem;
  padding: 1.5rem 1.75rem;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};

  p {
    font-family: var(--font-read);
    font-size: 0.98rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 0.75rem;
  }

  pre {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    line-height: 1.7;
    overflow-x: auto;
  }
`;

const QueuePage = () => (
  <Page>
    <BackLink to="/radar">Back to the radar</BackLink>
    <Title>Editorial queue</Title>
    <Lede>
      Machine-drafted, human-gated. Nothing here is published — these drafts wait for review,
      and the full article formats always do.
    </Lede>

    {queuedPosts.length === 0 ? (
      <Empty>The queue is empty. The pipeline will fill it as clusters cross the threshold.</Empty>
    ) : (
      queuedPosts.map((post) => (
        <DraftRow key={post.id} to={`/radar/post/${post.id}`}>
          <small>
            {POST_TYPE_LABELS[post.type] || post.type}
            {' '}<span>· drafted {timeAgo(post.createdAt)} · {post.generator}</span>
          </small>
          <strong>{post.title}</strong>
          {post.reviewReasons?.length > 0 && <p>Held because: {post.reviewReasons.join('; ')}</p>}
        </DraftRow>
      ))
    )}

    <HowTo>
      <p>Reviewing happens in the repo — approve or reject a draft, then commit and push to deploy:</p>
      <pre>{`npm run radar:review
npm run radar:approve -- <postId>
npm run radar:reject  -- <postId>`}</pre>
    </HowTo>
  </Page>
);

export default QueuePage;
