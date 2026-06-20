import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { deriveArticleId } from '../../utils/articleId';
import LibraryLayout from './LibraryLayout';
import SinceYourLastVisit from '../retention/SinceYourLastVisit';

const EmptyMsg = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-base);
  font-style: italic;
  color: ${({ theme }) => theme.textMuted};
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const Item = styled.li`
  border-top: 1px solid ${({ theme }) => theme.border};
  &:last-child { border-bottom: 1px solid ${({ theme }) => theme.border}; }
`;

const Row = styled.div`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding: 0.9rem 0;
`;

const ArticleLink = styled(Link)`
  flex: 1;
  font-family: var(--font-serif);
  font-size: var(--text-base);
  font-weight: 500;
  color: ${({ theme }) => theme.ink};
  line-height: 1.35;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const Meta = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  white-space: nowrap;
  letter-spacing: 0.04em;
`;

const RemoveBtn = styled.button`
  background: none;
  border: none;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.textFaint};
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  transition: color var(--dur-fast) var(--ease-out);

  &:hover { color: ${({ theme }) => theme.danger ?? theme.accent}; }
`;

const LibrarySaved = () => {
  const bookmarks = useSelector((s) => s.Bookmarks.bookmarks ?? []);
  const dispatch = useDispatch();

  return (
    <LibraryLayout>
      <SinceYourLastVisit />
      {bookmarks.length === 0 ? (
        <EmptyMsg>No saved stories yet. Bookmark articles from the Newsroom to find them here.</EmptyMsg>
      ) : (
        <List>
          {bookmarks.map((article) => {
            const id = article._id ?? deriveArticleId(article);
            return (
              <Item key={id}>
                <Row>
                  <ArticleLink to={`/news/article/${encodeURIComponent(article.title)}`} state={{ article }}>
                    {article.title}
                  </ArticleLink>
                  <Meta>{article.source?.name}</Meta>
                  <RemoveBtn
                    onClick={() => dispatch({ type: 'TOGGLE_BOOKMARK', payload: article })}
                    aria-label={`Remove "${article.title}" from saved`}
                  >
                    Remove
                  </RemoveBtn>
                </Row>
              </Item>
            );
          })}
        </List>
      )}
    </LibraryLayout>
  );
};

export default LibrarySaved;
