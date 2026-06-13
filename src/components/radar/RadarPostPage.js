import React, { useEffect } from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import PostArticle from './PostArticle';
import { getPostById } from '../../radar/radarData';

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
  margin-bottom: 3rem;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

const NotFound = styled.div`
  text-align: center;
  padding: 6rem 0;

  p {
    font-size: 1.5rem;
    opacity: 0.5;
    font-family: var(--font-serif);
    font-style: italic;
    margin-bottom: 2rem;
  }
`;

const RadarPostPage = () => {
  const { id } = useParams();
  const post = getPostById(id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!post) {
    return (
      <Page>
        <NotFound>
          <p>This signal has faded from the radar.</p>
          <BackLink to="/radar">Back to the radar</BackLink>
        </NotFound>
      </Page>
    );
  }

  return (
    <Page>
      <BackLink to="/radar">Back to the radar</BackLink>
      <PostArticle post={post} />
    </Page>
  );
};

export default RadarPostPage;
