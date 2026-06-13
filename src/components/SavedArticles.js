import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';
import ArticleCard from './ArticleCard';
import EmptyState from './EmptyState';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SortIcon from '@mui/icons-material/Sort';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { selectUserPrefs, setFeedSort } from '../store/userPrefsSlice';
import { showToast } from '../store/toastSlice';
import { buildJsonExport, buildMarkdownExport, triggerDownload } from '../utils/exportArticles';

const PageContainer = styled.div`
  padding: 2rem 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
`;

const SectionHeader = styled.div`
  margin-bottom: 3rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid ${({ theme }) => theme.text};
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const SectionTitle = styled.h2`
  font-size: clamp(2.5rem, 8vw, 4rem);
  color: ${({ theme }) => theme.text};
  line-height: 1;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-bottom: 0.5rem;
`;

const SortToggle = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  padding: 0.6rem 1rem;
  border-radius: 4px;
  font-weight: 700;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;

  &:hover {
    color: ${({ theme }) => theme.text};
    border-color: ${({ theme }) => theme.text};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 2.5rem 2rem;

  @media (max-width: 768px) {
    display: flex;
    flex-direction: column;
  }
`;

const SavedArticles = () => {
    const dispatch = useDispatch();
    const bookmarks = useSelector(state => state.Bookmarks.bookmarks);
    const { feedSort } = useSelector(selectUserPrefs);
    const [exportAnchor, setExportAnchor] = useState(null);

    const sorted = useMemo(
      () =>
        feedSort === 'newest'
          ? [...bookmarks].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
          : bookmarks,
      [bookmarks, feedSort]
    );

    const handleExportJson = () => {
      if (bookmarks.length === 0) return;
      triggerDownload(buildJsonExport(bookmarks, 'bookmarks'), 'journal-bookmarks.json', 'application/json');
      dispatch(showToast({ message: 'Download started', duration: 1500 }));
      setExportAnchor(null);
    };

    const handleExportMd = () => {
      if (bookmarks.length === 0) return;
      triggerDownload(buildMarkdownExport(bookmarks), 'journal-bookmarks.md', 'text/markdown');
      dispatch(showToast({ message: 'Download started', duration: 1500 }));
      setExportAnchor(null);
    };

    return (
        <PageContainer>
            <SectionHeader>
              <HeaderRow>
                <SectionTitle>Saved Articles</SectionTitle>
                <Controls>
                  <Tooltip title={feedSort === 'newest' ? 'Switch to relevance order' : 'Switch to newest first'}>
                    <SortToggle
                      $active={feedSort === 'newest'}
                      onClick={() => dispatch(setFeedSort(feedSort === 'newest' ? 'api' : 'newest'))}
                      aria-label={`Sort order: ${feedSort === 'newest' ? 'Newest first' : 'Relevance'}`}
                    >
                      {feedSort === 'newest'
                        ? <><AccessTimeIcon sx={{ fontSize: 16 }} /> Newest</>
                        : <><SortIcon sx={{ fontSize: 16 }} /> Relevance</>
                      }
                    </SortToggle>
                  </Tooltip>
                  <Button
                    size="small"
                    startIcon={<FileDownloadIcon />}
                    onClick={bookmarks.length > 0 ? (e) => setExportAnchor(e.currentTarget) : undefined}
                    disabled={bookmarks.length === 0}
                    aria-haspopup="menu"
                    aria-expanded={Boolean(exportAnchor)}
                    title={bookmarks.length === 0 ? 'No items to export yet' : 'Export bookmarks'}
                    sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.75rem' }}
                  >
                    Export
                  </Button>
                  <Menu
                    anchorEl={exportAnchor}
                    open={Boolean(exportAnchor)}
                    onClose={() => setExportAnchor(null)}
                    MenuListProps={{ role: 'menu' }}
                  >
                    <MenuItem role="menuitem" onClick={handleExportMd}>Download as Markdown</MenuItem>
                    <MenuItem role="menuitem" onClick={handleExportJson}>Download as JSON</MenuItem>
                  </Menu>
                </Controls>
              </HeaderRow>
            </SectionHeader>
            {sorted.length > 0 ? (
                <Grid>
                    {sorted.map((article, index) => (
                        <ArticleCard
                            key={(article.url || article.title) + index}
                            article={article}
                            variant={index === 0 ? 'hero' : index < 3 ? 'featured' : 'compact'}
                        />
                    ))}
                </Grid>
            ) : (
                <EmptyState
                  title="No saved stories"
                  message="Bookmark articles to read them later. Your saved stories will appear here."
                />
            )}
        </PageContainer>
    );
};

export default SavedArticles;
