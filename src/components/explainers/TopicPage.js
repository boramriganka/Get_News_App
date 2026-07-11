import React from 'react';
import styled from 'styled-components';
import { Link, useParams, Navigate } from 'react-router-dom';
import { getByCategory } from '../../explainers/index';
import { getCategory } from '../../explainers/categories';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import FollowButton from '../follow/FollowButton';

const Layout = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 1.5rem 4rem;
`;

const Breadcrumb = styled.div`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2.5rem;

  a {
    color: ${({ theme }) => theme.accent};
    &:hover { text-decoration: underline; }
  }
`;

const Header = styled.div`
  margin-bottom: 3rem;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2rem, 5vw, 2.8rem);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.05;
  margin: 0 0 0.75rem;
`;

const Blurb = styled.p`
  font-family: var(--font-read);
  font-size: 1.05rem;
  font-style: italic;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const Grid = styled.div`
  display: grid;
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
`;

const Card = styled(Link)`
  display: block;
  padding: 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background 0.2s;

  &:hover {
    background: ${({ theme }) => theme.surface};
  }
`;

const CardTitle = styled.h2`
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.4rem;
  line-height: 1.2;
`;

const CardMeta = styled.div`
  display: flex;
  gap: 0.875rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.6rem;
`;

const CardPromise = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.55;
  margin: 0;
`;

const TopicPage = () => {
  const { categoryId } = useParams();
  const cat = getCategory(categoryId);
  const explainers = getByCategory(categoryId);
  const listRef = useScrollReveal();

  useDocumentTitle(cat ? `${cat.label} explainers` : null);

  if (!cat) return <Navigate to="/" replace />;

  return (
    <Layout>
      <Breadcrumb>
        <Link to="/">Explainers</Link> / {cat.short}
      </Breadcrumb>

      <Header>
        <TitleRow>
          <Title>{cat.label}</Title>
          <FollowButton kind="topic" id={categoryId} label={cat.short} />
        </TitleRow>
        <Blurb>{cat.blurb}</Blurb>
      </Header>

      <Grid ref={listRef}>
        {explainers.map((e) => (
          <Card key={e.slug} to={`/explained/${e.slug}`}>
            <CardMeta>
              <span>{e.readingTime} min read</span>
              {e.featured && <span>Featured</span>}
            </CardMeta>
            <CardTitle>{e.title}</CardTitle>
            <CardPromise>{e.promise}</CardPromise>
          </Card>
        ))}
      </Grid>
    </Layout>
  );
};

export default TopicPage;
