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
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

// Thin reading-progress indicator for Continue Reading items (PRD §9.3, §9.7).
const Progress = styled.span`
  display: inline-block;
  width: 52px;
  height: 3px;
  border-radius: 2px;
  background: ${({ theme }) => theme.border};
  position: relative;
  overflow: hidden;
  flex-shrink: 0;

  &::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: ${({ $ratio }) => Math.min(100, Math.max(0, Math.round($ratio * 100)))}%;
    background: ${({ theme }) => theme.accent};
  }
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

  // Three sections per PRD §9.3, mutually exclusive: Continue Reading
  // (in progress, 10–90%), Completed (read to the end), and Recently viewed
  // (everything else, most recent first — history is already readAt-desc).
  const { inProgress, completed, recent } = useMemo(() => {
    const ip = [];
    const done = [];
    const rest = [];
    for (const h of history) {
      if (h.completed) done.push(h);
      else if (typeof h.scrollRatio === 'number' && h.scrollRatio >= 0.1) ip.push(h);
      else rest.push(h);
    }
    return { inProgress: ip, completed: done, recent: rest };
  }, [history]);

  const renderRow = (h, extraMeta = null) => (
    <Item key={h._id}>
      <Row>
        <ArticleLink to={`/news/article/${encodeURIComponent(h.title)}`}>
          {h.title}
        </ArticleLink>
        <Meta>
          {extraMeta}
          <span>{[h.source?.name, formatReadAt(h.readAt)].filter(Boolean).join(' · ')}</span>
        </Meta>
      </Row>
    </Item>
  );

  return (
    <LibraryLayout>
      {history.length === 0 ? (
        <EmptyMsg>No reading history yet. Articles you open will appear here.</EmptyMsg>
      ) : (
        <>
          {inProgress.length > 0 && (
            <>
              <SectionLabel>Continue reading</SectionLabel>
              <List>
                {inProgress.map((h) =>
                  renderRow(h, <Progress $ratio={h.scrollRatio} aria-hidden="true" />)
                )}
              </List>
            </>
          )}
          {recent.length > 0 && (
            <>
              <SectionLabel>Recently viewed</SectionLabel>
              <List>{recent.map((h) => renderRow(h))}</List>
            </>
          )}
          {completed.length > 0 && (
            <>
              <SectionLabel>Completed</SectionLabel>
              <List>{completed.map((h) => renderRow(h))}</List>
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
