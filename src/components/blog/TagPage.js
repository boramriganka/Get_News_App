import React from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import blogPosts, { formatPostDate, postReadingTime } from '../../data/blogPosts';
import useScrollReveal from '../../hooks/useScrollReveal';

const PageContainer = styled.div`
  padding: 3.5rem 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const BackLink = styled(Link)`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Title = styled.h1`
  font-size: clamp(2.4rem, 6vw, 4.8rem);
  font-weight: 460;
  letter-spacing: -0.03em;
  margin: 2.5rem 0 0.75rem;

  em {
    color: ${({ theme }) => theme.accent};
    font-style: italic;
  }
`;

const Count = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 3.5rem;
`;

const Row = styled(Link)`
  display: grid;
  grid-template-columns: 4rem 1fr auto;
  align-items: baseline;
  gap: 2rem;
  padding: 1.6rem 0.5rem 1.6rem 0;
  border-top: 1px solid ${({ theme }) => theme.border};
  transition: padding-left 0.3s cubic-bezier(0.165, 0.84, 0.44, 1), background 0.3s;

  &:last-child {
    border-bottom: 1px solid ${({ theme }) => theme.border};
  }

  &:hover {
    padding-left: 1rem;
    background: ${({ theme }) => theme.surface};
  }

  &:hover h3 {
    color: ${({ theme }) => theme.accent};
  }

  @media (max-width: 800px) {
    grid-template-columns: 2.6rem 1fr;
    gap: 1rem;
  }
`;

const RowNumber = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textSecondary};
`;

const RowBody = styled.div`
  min-width: 0;
`;

const RowTitle = styled.h3`
  font-size: clamp(1.3rem, 2.4vw, 1.9rem);
  font-weight: 480;
  letter-spacing: -0.02em;
  line-height: 1.12;
  transition: color 0.25s;
`;

const RowExcerpt = styled.p`
  font-family: var(--font-read);
  font-size: 1rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 0.5rem;
  max-width: 64ch;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media (max-width: 800px) {
    display: none;
  }
`;

const RowMeta = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;

  @media (max-width: 800px) {
    grid-column: 2;
    margin-top: 0.5rem;
  }
`;

const Empty = styled.p`
  font-size: 1.5rem;
  opacity: 0.5;
  font-family: var(--font-serif);
  font-style: italic;
  padding: 4rem 0;
`;

const fmt3 = (n) => String(n).padStart(3, '0');

const TagPage = () => {
  const { tag } = useParams();
  const listRef = useScrollReveal();
  const decoded = decodeURIComponent(tag || '');
  const posts = blogPosts.filter((p) =>
    p.tags.some((t) => t.toLowerCase() === decoded.toLowerCase())
  );
  const displayTag = posts[0]
    ? posts[0].tags.find((t) => t.toLowerCase() === decoded.toLowerCase())
    : decoded;

  return (
    <PageContainer>
      <BackLink to="/blog">Back to the index</BackLink>
      <Title>
        Tagged <em>{displayTag}</em>
      </Title>
      <Count>
        {posts.length} {posts.length === 1 ? 'essay' : 'essays'}
      </Count>

      {posts.length === 0 ? (
        <Empty>Nothing written under this tag yet.</Empty>
      ) : (
        <div ref={listRef}>
          {posts.map((post, i) => (
            <Row key={post.slug} to={`/blog/${post.slug}`}>
              <RowNumber>{fmt3(posts.length - i)}</RowNumber>
              <RowBody>
                <RowTitle>{post.title}</RowTitle>
                <RowExcerpt>{post.excerpt}</RowExcerpt>
              </RowBody>
              <RowMeta>
                {formatPostDate(post.date)} / {postReadingTime(post)} min
              </RowMeta>
            </Row>
          ))}
        </div>
      )}
    </PageContainer>
  );
};

export default TagPage;
