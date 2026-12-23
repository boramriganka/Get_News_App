import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import blogPosts, { AUTHOR, formatPostDate, postReadingTime } from '../../data/blogPosts';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Opener, Wrap, Section, Lead, Ledger, LedgerRow } from '../ui/editorial';

const Latest = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
  gap: 20px clamp(24px, 6vw, 110px);
  align-items: end;

  h2 {
    grid-column: 1 / -1;
    font-size: clamp(34px, 5vw, 84px);
    font-weight: 420;
    line-height: 0.98;
    letter-spacing: -0.035em;
    max-width: 18ch;
  }

  span {
    font: 420 15px/1.5 var(--font-sans);
    color: ${({ theme }) => theme.textSecondary};
  }

  &:hover h2 { font-style: italic; }

  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

const BlogHome = () => {
  const [latest, ...rest] = blogPosts;
  useDocumentTitle('Blog');

  return (
    <>
      <Opener
        id="javascript"
        title="Blog"
        lead={AUTHOR.bio}
        aside={(
          <>
            {blogPosts.length} essays by {AUTHOR.name}.{' '}
            <a href="/rss.xml" style={{ textDecoration: 'underline', textUnderlineOffset: '0.2em' }}>Subscribe by RSS</a>
          </>
        )}
      />

      <Section>
        <Latest to={`/blog/${latest.slug}`}>
          <h2>{latest.title}</h2>
          <Lead style={{ maxWidth: '52ch' }}>{latest.excerpt}</Lead>
          <span>Latest, {formatPostDate(latest.date)}, {postReadingTime(latest)} min</span>
        </Latest>
      </Section>

      <Wrap>
        <Ledger>
          {rest.map((post) => (
            <LedgerRow
              key={post.slug}
              to={`/blog/${post.slug}`}
              title={post.title}
              text={post.excerpt}
              meta={<>{post.tags[0]}<br />{formatPostDate(post.date)}</>}
              figure={`${postReadingTime(post)} min`}
            />
          ))}
        </Ledger>
      </Wrap>
    </>
  );
};

export default BlogHome;
