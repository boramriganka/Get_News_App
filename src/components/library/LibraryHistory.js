import React, { useMemo } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectReadingHistory, clearHistory } from '../../store/readingHistorySlice';
import LibraryLayout from './LibraryLayout';

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin: 2rem 0 0.5rem;

  &:first-child { margin-top: 0; }
`;

const EmptyMsg = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-base);
  font-style: italic;
  color: ${({ theme }) => theme.textMuted};
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 1rem;
`;

const Item = styled.li`
  border-top: 1px solid ${({ theme }) => theme.border};
  &:last-child { border-bottom: 1px solid ${({ theme }) => theme.border}; }
`;

const Row = styled.div`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding: 0.75rem 0;
`;

const ArticleLink = styled(Link)`
  flex: 1;
  font-size: var(--text-base);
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

const ClearBtn = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.textSecondary};
  padding: 0.35rem 0.85rem;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 2rem;
  transition: border-color var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.danger ?? theme.accent};
    color: ${({ theme }) => theme.danger ?? theme.accent};
  }
`;

function formatReadAt(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const now = new Date();
  const diffMs = now - d;
  const diffH = diffMs / 3600000;
  if (diffH < 24) return `${Math.round(diffH)}h ago`;
  const diffD = Math.round(diffH / 24);
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const LibraryHistory = () => {
  const history = useSelector(selectReadingHistory);
  const dispatch = useDispatch();

  const { recent, older } = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
    return {
      recent: history.filter((h) => new Date(h.readAt) >= cutoff),
      older: history.filter((h) => new Date(h.readAt) < cutoff),
    };
  }, [history]);

  return (
    <LibraryLayout>
      {history.length === 0 ? (
        <EmptyMsg>No reading history yet. Articles you open will appear here.</EmptyMsg>
      ) : (
        <>
          {recent.length > 0 && (
            <>
              <SectionLabel>Recently viewed</SectionLabel>
              <List>
                {recent.map((h) => (
                  <Item key={h._id}>
                    <Row>
                      <ArticleLink to={`/news/article/${encodeURIComponent(h.title)}`}>
                        {h.title}
                      </ArticleLink>
                      <Meta>{h.source?.name} · {formatReadAt(h.readAt)}</Meta>
                    </Row>
                  </Item>
                ))}
              </List>
            </>
          )}
          {older.length > 0 && (
            <>
              <SectionLabel>Earlier</SectionLabel>
              <List>
                {older.map((h) => (
                  <Item key={h._id}>
                    <Row>
                      <ArticleLink to={`/news/article/${encodeURIComponent(h.title)}`}>
                        {h.title}
                      </ArticleLink>
                      <Meta>{h.source?.name} · {formatReadAt(h.readAt)}</Meta>
                    </Row>
                  </Item>
                ))}
              </List>
            </>
          )}
          <ClearBtn onClick={() => { if (window.confirm('Clear all reading history?')) dispatch(clearHistory()); }}>
            Clear history
          </ClearBtn>
        </>
      )}
    </LibraryLayout>
  );
};

export default LibraryHistory;
