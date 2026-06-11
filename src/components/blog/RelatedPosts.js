import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import blogPosts, { formatPostDate } from '../../data/blogPosts';

const Section = styled.section`
  margin-top: 4rem;
  padding-top: 2.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const Label = styled.h2`
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;
`;

const List = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;

  &:hover .related-cover {
    transform: scale(1.03);
  }

  &:hover h3 {
    color: ${({ theme }) => theme.accent};
  }
`;

const CoverWrap = styled.div`
  overflow: hidden;
  border-radius: 2px;
  aspect-ratio: 16 / 8;
`;

const Cover = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$cover'].includes(prop),
})`
  width: 100%;
  height: 100%;
  background: ${({ $cover }) => $cover};
  transition: transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
`;

const Meta = styled.p`
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.accent};

  span {
    color: ${({ theme }) => theme.textSecondary};
    font-weight: 600;
  }
`;

const PostTitle = styled.h3`
  font-size: 1.3rem;
  line-height: 1.15;
  transition: color 0.2s;
`;

// Posts sharing the most tags with the current one; recency breaks ties and
// fills in when nothing overlaps.
const RelatedPosts = ({ currentPost, limit = 2 }) => {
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
      <Label>Keep Reading</Label>
      <List>
        {related.map((post) => (
          <Card key={post.slug} to={`/blog/${post.slug}`}>
            <CoverWrap>
              <Cover className="related-cover" $cover={post.cover} />
            </CoverWrap>
            <Meta>
              {post.tags[0]} <span>· {formatPostDate(post.date)}</span>
            </Meta>
            <PostTitle>{post.title}</PostTitle>
          </Card>
        ))}
      </List>
    </Section>
  );
};

export default RelatedPosts;
