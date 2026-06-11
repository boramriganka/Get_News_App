import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import blogPosts, { formatPostDate, postReadingTime } from '../../data/blogPosts';

const Section = styled.section`
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const Label = styled.h2`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

const Row = styled(Link)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 2rem;
  padding: 1.25rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  &:hover h3 {
    color: ${({ theme }) => theme.accent};
  }

  @media (max-width: 600px) {
    flex-direction: column;
    gap: 0.4rem;
  }
`;

const PostTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 480;
  line-height: 1.2;
  letter-spacing: -0.015em;
  transition: color 0.2s;
`;

const Meta = styled.span`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;

  b {
    font-weight: 500;
    color: ${({ theme }) => theme.accent};
    margin-right: 0.75rem;
  }
`;

// Posts sharing the most tags with the current one; recency breaks ties and
// fills in when nothing overlaps.
const RelatedPosts = ({ currentPost, limit = 3 }) => {
  const related = blogPosts
    .filter((p) => p.slug !== currentPost.slug)
    .map((p) => ({
      post: p,
      shared: p.tags.filter((t) => currentPost.tags.includes(t)).length,
    }))
    .sort((a, b) => b.shared - a.shared || b.post.date.localeCompare(a.post.date))
    .slice(0, limit)
    .map(({ post }) => post);

  if (!related.length) return null;

  return (
    <Section>
      <Label>Keep reading</Label>
      {related.map((post) => (
        <Row key={post.slug} to={`/blog/${post.slug}`}>
          <PostTitle>{post.title}</PostTitle>
          <Meta>
            <b>{post.tags[0]}</b>
            {formatPostDate(post.date)} / {postReadingTime(post)} min
          </Meta>
        </Row>
      ))}
    </Section>
  );
};

export default RelatedPosts;
