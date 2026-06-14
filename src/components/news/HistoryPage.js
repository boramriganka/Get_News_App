import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Button from '@mui/material/Button';
import { selectReadingHistory, clearHistory } from '../../store/readingHistorySlice';
import { showToast } from '../../store/toastSlice';
import { buildJsonExport, triggerDownload } from '../../utils/exportArticles';
import EmptyState from '../EmptyState';

const PageContainer = styled.div`
  padding: 2rem 1.5rem;
  max-width: 1000px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid ${({ theme }) => theme.text};
`;

const PageTitle = styled.h1`
  font-size: clamp(2.5rem, 8vw, 4rem);
  line-height: 1;
  margin: 0;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  padding-bottom: 0.5rem;
`;

const ClearButton = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.72rem;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.text};
    color: ${({ theme }) => theme.body};
  }
`;

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 3rem;
`;

const FilterControl = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;

  label {
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.textSecondary};
  }

  select, input {
    padding: 0.6rem 0.85rem;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: 4px;
    background: ${({ theme }) => theme.body};
    color: ${({ theme }) => theme.text};
    font-family: inherit;
    font-weight: 600;
    font-size: 0.85rem;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.text};
    }
  }
`;

const WeekGroup = styled.section`
  margin-bottom: 3rem;
`;

const WeekHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const WeekTitle = styled.h2`
  font-size: 1rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0;
`;

const WeekCount = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 600;
`;

const HistoryRow = styled.button`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 0.75rem 0;
  cursor: pointer;
  border-bottom: 1px solid ${({ theme }) => theme.border}55;

  &:hover h3 { color: ${({ theme }) => theme.accent}; }
`;

const RowTitle = styled.h3`
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 500;
  margin: 0;
  line-height: 1.3;
  transition: color 0.2s;
`;

const RowMeta = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
  font-weight: 600;
`;

// ISO week key (YYYY-Www) from a local date, plus a friendly label.
function weekKeyAndLabel(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return { key: 'unknown', label: 'Unknown date' };
  const tmp = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (tmp.getDay() + 6) % 7; // Mon=0
  tmp.setDate(tmp.getDate() - day); // Monday of this week
  const weekStart = new Date(tmp);
  const weekEnd = new Date(tmp);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const opts = { month: 'short', day: 'numeric' };
  const label = `${weekStart.toLocaleDateString('en-US', opts)} – ${weekEnd.toLocaleDateString('en-US', opts)}`;
  const key = `${weekStart.getFullYear()}-${weekStart.getMonth()}-${weekStart.getDate()}`;
  return { key, label };
}

const HistoryPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const history = useSelector(selectReadingHistory);

  const [sourceFilter, setSourceFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const sources = useMemo(() => {
    const set = new Set(history.map((h) => h.source?.name).filter(Boolean));
    return [...set].sort();
  }, [history]);

  const topics = useMemo(() => {
    const map = new Map();
    history.forEach((h) =>
      (h.matchedTopics ?? []).forEach((t) => {
        if (t?.id) map.set(t.id, t.label ?? t.id);
      })
    );
    return [...map.entries()];
  }, [history]);

  const filtered = useMemo(() => {
    return history.filter((h) => {
      if (sourceFilter !== 'all' && h.source?.name !== sourceFilter) return false;
      if (topicFilter !== 'all' && !(h.matchedTopics ?? []).some((t) => t.id === topicFilter)) return false;
      if (fromDate && new Date(h.readAt) < new Date(fromDate)) return false;
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        if (new Date(h.readAt) > end) return false;
      }
      return true;
    });
  }, [history, sourceFilter, topicFilter, fromDate, toDate]);

  const weeks = useMemo(() => {
    const groups = [];
    const byKey = new Map();
    filtered.forEach((item) => {
      const { key, label } = weekKeyAndLabel(item.readAt);
      if (!byKey.has(key)) {
        const g = { key, label, items: [] };
        byKey.set(key, g);
        groups.push(g);
      }
      byKey.get(key).items.push(item);
    });
    return groups;
  }, [filtered]);

  const handleExport = () => {
    if (history.length === 0) return;
    triggerDownload(
      buildJsonExport(history, 'readingHistory'),
      'journal-reading-history.json',
      'application/json'
    );
    dispatch(showToast({ message: 'Download started', duration: 1500 }));
  };

  const openItem = (item) => {
    navigate(`/news/article/${encodeURIComponent(item.title)}`, { state: { article: item } });
  };

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  if (history.length === 0) {
    return (
      <PageContainer>
        <PageHeader>
          <PageTitle>Reading history</PageTitle>
        </PageHeader>
        <EmptyState
          title="Nothing read yet"
          message="Open any article and it will appear here, grouped by week and searchable by source and date."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle>Reading history</PageTitle>
        <HeaderActions>
          <Button
            size="small"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.75rem' }}
          >
            Export
          </Button>
          <ClearButton onClick={() => dispatch(clearHistory())}>Clear history</ClearButton>
        </HeaderActions>
      </PageHeader>

      <Filters>
        <FilterControl>
          <label htmlFor="source-filter">Source</label>
          <select id="source-filter" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
            <option value="all">All sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </FilterControl>

        {topics.length > 0 && (
          <FilterControl>
            <label htmlFor="topic-filter">Topic</label>
            <select id="topic-filter" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
              <option value="all">All topics</option>
              {topics.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </FilterControl>
        )}

        <FilterControl>
          <label htmlFor="from-date">From</label>
          <input id="from-date" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </FilterControl>

        <FilterControl>
          <label htmlFor="to-date">To</label>
          <input id="to-date" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </FilterControl>
      </Filters>

      {weeks.length === 0 ? (
        <EmptyState title="No matches" message="No reading history matches these filters." />
      ) : (
        weeks.map((week) => (
          <WeekGroup key={week.key}>
            <WeekHeader>
              <WeekTitle>{week.label}</WeekTitle>
              <WeekCount>{week.items.length} article{week.items.length === 1 ? '' : 's'}</WeekCount>
            </WeekHeader>
            {week.items.map((item) => (
              <HistoryRow key={`${item._id}-${item.readAt}`} onClick={() => openItem(item)}>
                <RowTitle>{item.title}</RowTitle>
                <RowMeta>{item.source?.name} · {formatTime(item.readAt)}</RowMeta>
              </HistoryRow>
            ))}
          </WeekGroup>
        ))
      )}
    </PageContainer>
  );
};

export default HistoryPage;
