import React from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import blogPosts, { formatPostDate } from '../../data/blogPosts';
import useScrollReveal from '../../hooks/useScrollReveal';

const PageContainer = styled.div`
  padding: 3rem 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
`;

const BackLink = styled(Link)`
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const Title = styled.h1`
  font-size: clamp(2.5rem, 7vw, 5rem);
  letter-spacing: -0.04em;
  margin: 2rem 0 1rem;

  em {
    color: ${({ theme }) => theme.accent};
    font-style: italic;
  }
`;

const Count = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 500;
  margin-bottom: 4rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem 2rem;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  &:hover .tag-cover {
    transform: scale(1.03);
  }

  &:hover h3 {
    color: ${({ theme }) => theme.accent};
  }
`;

const CoverWrap = styled.div`
  overflow: hidden;
  border-radius: 2px;
  aspect-ratio: 16 / 10;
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
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.textSecondary};
`;

const PostTitle = styled.h3`
  font-size: 1.4rem;
  line-height: 1.15;
  transition: color 0.2s;
`;

const Excerpt = styled.p`
  font-size: 0.95rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.7;
`;

const Empty = styled.p`
  font-size: 1.5rem;
  opacity: 0.4;
  font-family: var(--font-serif);
  font-style: italic;
  padding: 4rem 0;
`;

const TagPage = () => {
  const { tag } = useParams();
  const gridRef = useScrollReveal();
  const decoded = decodeURIComponent(tag || '');
  const posts = blogPosts.filter((p) =>
    p.tags.some((t) => t.toLowerCase() === decoded.toLowerCase())
  );
  const displayTag = posts[0]
    ? posts[0].tags.find((t) => t.toLowerCase() === decoded.toLowerCase())
    : decoded;

  return (
    <PageContainer>
      <BackLink to="/">← All writing</BackLink>
      <Title>
        Tagged <em>{displayTag}</em>
      </Title>
      <Count>
        {posts.length} {posts.length === 1 ? 'post' : 'posts'}
      </Count>

      {posts.length === 0 ? (
        <Empty>Nothing written under this tag yet.</Empty>
      ) : (
        <Grid ref={gridRef}>
          {posts.map((post) => (
            <Card key={post.slug} to={`/blog/${post.slug}`}>
              <CoverWrap>
                <Cover className="tag-cover" $cover={post.cover} />
              </CoverWrap>
              <Meta>{formatPostDate(post.date)}</Meta>
              <PostTitle>{post.title}</PostTitle>
              <Excerpt>{post.excerpt}</Excerpt>
            </Card>
          ))}
        </Grid>
      )}
    </PageContainer>
  );
};

export default TagPage;
