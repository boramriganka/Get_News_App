import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromQueue } from '../../store/readQueueSlice';
import LibraryLayout from './LibraryLayout';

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

const LibraryReadLater = () => {
  const items = useSelector((s) => s.ReadQueue.items ?? []);
  const dispatch = useDispatch();

  return (
    <LibraryLayout>
      {items.length === 0 ? (
        <EmptyMsg>Your Read Later queue is empty. Use the queue button on any story card to add it here.</EmptyMsg>
      ) : (
        <List>
          {items.map((article) => (
            <Item key={article._id || article.url}>
              <Row>
                <ArticleLink to={`/news/article/${encodeURIComponent(article.title)}`} state={{ article }}>
                  {article.title}
                </ArticleLink>
                <Meta>{article.source?.name}</Meta>
                <RemoveBtn
                  onClick={() => dispatch(removeFromQueue(article._id))}
                  aria-label={`Remove "${article.title}" from Read Later`}
                >
                  Remove
                </RemoveBtn>
              </Row>
            </Item>
          ))}
        </List>
      )}
    </LibraryLayout>
  );
};

export default LibraryReadLater;
