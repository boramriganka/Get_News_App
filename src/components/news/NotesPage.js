import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { selectNotes, deleteNote } from '../../store/notesSlice';
import { selectHighlights, deleteHighlight } from '../../store/highlightsSlice';
import { showToast } from '../../store/toastSlice';
import { buildNotesJsonExport, buildNotesMarkdownExport } from '../../utils/exportNotes';
import { triggerDownload } from '../../utils/exportArticles';
import { FEATURES } from '../../config/features';

const PageContainer = styled.div`
  max-width: 820px;
  margin: 0 auto;
  padding: 3rem 1.5rem 6rem;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  margin: 0;
`;

const Sub = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0.5rem 0 2rem;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 200px;
  padding: 0.6rem 0.9rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  font-family: var(--font-read);
  font-size: 0.95rem;

  &:focus { outline: none; border-color: ${({ theme }) => theme.accent}; }
`;

const FilterGroup = styled.div`
  display: flex;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  overflow: hidden;
`;

const FilterBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  background: ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  color: ${({ theme, $active }) => ($active ? '#fff' : theme.textSecondary)};
  border: none;
  border-right: 1px solid ${({ theme }) => theme.border};
  padding: 0.55rem 0.85rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;

  &:last-child { border-right: none; }
  &:hover { background: ${({ theme, $active }) => ($active ? theme.accent : theme.border)}; }
`;

const ArticleGroup = styled.div`
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const GroupTitle = styled(Link)`
  display: block;
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  margin-bottom: 0.25rem;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const GroupSource = styled.span`
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
`;

const Item = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-top: 1rem;
`;

const ItemBody = styled.div`
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background: ${({ theme, $highlight }) => ($highlight ? `${theme.accent}0d` : theme.border + '44')};
  border-left: 3px solid ${({ theme, $highlight }) => ($highlight ? theme.accent : theme.border)};
  font-family: var(--font-read);
  font-size: 0.95rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.text};
  white-space: pre-wrap;
  font-style: ${({ $highlight }) => ($highlight ? 'italic' : 'normal')};
`;

const Kind = styled.span`
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 0.58rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.25rem 0.45rem;
  border-radius: 4px;
  margin-top: 0.2rem;
  background: ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.textSecondary};
`;

const DelBtn = styled.button`
  flex-shrink: 0;
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.textSecondary};
  opacity: 0.5;
  padding: 0.25rem;
  display: flex;
  &:hover { opacity: 1; color: #e5484d; }
`;

const Empty = styled.div`
  text-align: center;
  padding: 6rem 0;
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.2rem;
  color: ${({ theme }) => theme.textSecondary};
  opacity: 0.6;
`;

// Unified memory index: every note and highlight, grouped by article,
// searchable, filterable, and exportable. The recall + export pillars.
const NotesPage = () => {
  const dispatch = useDispatch();
  const notes = useSelector(selectNotes);
  const highlights = useSelector(selectHighlights);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all | notes | highlights
  const [exportAnchor, setExportAnchor] = useState(null);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map();
    const push = (articleId, meta, entry) => {
      if (!map.has(articleId)) {
        map.set(articleId, { ...meta, entries: [] });
      }
      map.get(articleId).entries.push(entry);
    };

    if (filter !== 'highlights') {
      notes.forEach((n) => {
        if (q && !n.body.toLowerCase().includes(q) && !n.articleTitle.toLowerCase().includes(q)) return;
        push(n.articleId, { title: n.articleTitle, url: n.articleUrl, source: n.source?.name }, {
          kind: 'note', id: n.id, text: n.body, at: n.updatedAt,
        });
      });
    }
    if (filter !== 'notes') {
      highlights.forEach((h) => {
        if (q && !h.text.toLowerCase().includes(q) && !h.articleTitle.toLowerCase().includes(q)) return;
        push(h.articleId, { title: h.articleTitle, url: h.articleUrl, source: h.source?.name }, {
          kind: 'highlight', id: h.id, text: h.text, at: h.createdAt,
        });
      });
    }

    return [...map.values()].sort((a, b) => {
      const aLatest = Math.max(...a.entries.map((e) => new Date(e.at || 0).getTime()));
      const bLatest = Math.max(...b.entries.map((e) => new Date(e.at || 0).getTime()));
      return bLatest - aLatest;
    });
  }, [notes, highlights, query, filter]);

  const total = notes.length + highlights.length;

  const handleExport = (fmt) => {
    setExportAnchor(null);
    if (total === 0) return;
    if (fmt === 'json') {
      triggerDownload(buildNotesJsonExport(notes, highlights), 'journal-notes.json', 'application/json');
    } else {
      triggerDownload(buildNotesMarkdownExport(notes, highlights), 'journal-notes.md', 'text/markdown');
    }
    dispatch(showToast({ message: 'Download started', duration: 1500 }));
  };

  const removeEntry = (entry) => {
    if (entry.kind === 'note') dispatch(deleteNote(entry.id));
    else dispatch(deleteHighlight(entry.id));
  };

  return (
    <PageContainer>
      <HeaderRow>
        <div>
          <Title>Notes & Highlights</Title>
          <Sub>{notes.length} notes · {highlights.length} highlights</Sub>
        </div>
        <Button
          size="small"
          startIcon={<FileDownloadIcon />}
          onClick={total > 0 ? (e) => setExportAnchor(e.currentTarget) : undefined}
          disabled={total === 0}
          aria-haspopup="menu"
          sx={{ textTransform: 'none', fontWeight: 700 }}
        >
          Export
        </Button>
        <Menu anchorEl={exportAnchor} open={Boolean(exportAnchor)} onClose={() => setExportAnchor(null)}>
          <MenuItem onClick={() => handleExport('md')}>Download as Markdown</MenuItem>
          <MenuItem onClick={() => handleExport('json')}>Download as JSON</MenuItem>
        </Menu>
      </HeaderRow>

      <Toolbar>
        <SearchInput
          placeholder="Search notes and highlights…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search notes and highlights"
        />
        <FilterGroup role="group" aria-label="Filter by type">
          <FilterBtn $active={filter === 'all'} onClick={() => setFilter('all')}>All</FilterBtn>
          <FilterBtn $active={filter === 'notes'} onClick={() => setFilter('notes')}>Notes</FilterBtn>
          <FilterBtn $active={filter === 'highlights'} onClick={() => setFilter('highlights')}>Highlights</FilterBtn>
        </FilterGroup>
      </Toolbar>

      {groups.length === 0 ? (
        <Empty>
          {total === 0
            ? 'No notes or highlights yet. Open an article to add one.'
            : 'Nothing matches your search.'}
        </Empty>
      ) : (
        groups.map((g) => (
          <ArticleGroup key={g.title + g.url}>
            <GroupTitle to={`/news/article/${encodeURIComponent(g.title)}`}>{g.title}</GroupTitle>
            {g.source && <GroupSource>{g.source}</GroupSource>}
            {g.entries.map((entry) => (
              <Item key={entry.id}>
                <Kind>{entry.kind === 'note' ? 'Note' : 'Quote'}</Kind>
                <ItemBody $highlight={entry.kind === 'highlight'}>{entry.text}</ItemBody>
                <DelBtn onClick={() => removeEntry(entry)} aria-label={`Delete ${entry.kind}`}>
                  <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                </DelBtn>
              </Item>
            ))}
          </ArticleGroup>
        ))
      )}
    </PageContainer>
  );
};

export default FEATURES.articleNotes || FEATURES.highlights ? NotesPage : () => null;
