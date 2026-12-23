import React from 'react';
import styled from 'styled-components';
import { useParams } from 'react-router-dom';
import blogPosts, { formatPostDate, postReadingTime } from '../../data/blogPosts';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Wrap, Lead, Ledger, LedgerRow, TextLink } from '../ui/editorial';

const Head = styled(Wrap)`
  padding-block: clamp(32px, 4vw, 64px);

  h1 {
    font-size: clamp(40px, 7vw, 116px);
    font-weight: 420;
    line-height: 0.95;
    letter-spacing: -0.035em;
    margin: 14px 0 20px -0.03em;
  }
`;

const TagPage = () => {
  const { tag } = useParams();
  const decoded = decodeURIComponent(tag || '');
  const matches = (t) => t.toLowerCase() === decoded.toLowerCase();
  const posts = blogPosts.filter((p) => p.tags.some(matches));
  const displayTag = posts[0] ? posts[0].tags.find(matches) : decoded;
  useDocumentTitle(displayTag);

  return (
    <>
      <Head>
        <TextLink to="/blog">Blog</TextLink>
        <h1>{displayTag}</h1>
        <Lead>
          {posts.length === 0
            ? 'Nothing written under this tag yet.'
            : `${posts.length} ${posts.length === 1 ? 'essay' : 'essays'}, newest first.`}
        </Lead>
      </Head>
      {posts.length > 0 && (
        <Wrap>
          <Ledger>
            {posts.map((post) => (
              <LedgerRow
                key={post.slug}
                to={`/blog/${post.slug}`}
                title={post.title}
                text={post.excerpt}
                meta={formatPostDate(post.date)}
                figure={`${postReadingTime(post)} min`}
              />
            ))}
          </Ledger>
        </Wrap>
      )}
    </>
  );
};

export default TagPage;
