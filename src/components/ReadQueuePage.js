import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { clearQueue } from '../store/readQueueSlice';
import ArticleCard from './ArticleCard';
import EmptyState from './EmptyState';
import { estimateReadingTime } from '../utils/readingTime';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import { showToast } from '../store/toastSlice';
import { buildJsonExport, buildMarkdownExport, triggerDownload } from '../utils/exportArticles';

const PageContainer = styled.div`
  padding: 2rem var(--gut);
  max-width: 1760px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 4rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 2rem;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Title = styled.h1`
  font-size: clamp(2.5rem, 8vw, 4rem);
  line-height: 1;
  margin: 0;
  font-weight: 420;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.1rem;
  font-weight: 500;
  margin: 0;
`;

const ClearButton = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  padding: 0.75rem 1.5rem;
  font-weight: 560;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.text};
    color: ${({ theme }) => theme.body};
    border-color: ${({ theme }) => theme.text};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 2rem;
`;

const ReadQueuePage = () => {
  const dispatch = useDispatch();
  const queueItems = useSelector(state => state.ReadQueue.items);
  const [exportAnchor, setExportAnchor] = useState(null);

  const handleExportJson = () => {
    if (queueItems.length === 0) return;
    triggerDownload(buildJsonExport(queueItems, 'readQueue'), 'journal-read-queue.json', 'application/json');
    dispatch(showToast({ message: 'Download started', duration: 1500 }));
    setExportAnchor(null);
  };

  const handleExportMd = () => {
    if (queueItems.length === 0) return;
    triggerDownload(buildMarkdownExport(queueItems), 'journal-read-queue.md', 'text/markdown');
    dispatch(showToast({ message: 'Download started', duration: 1500 }));
    setExportAnchor(null);
  };

  const totalMinutes = useMemo(() => {
    return queueItems.reduce((acc, item) => {
      const text = (item.description || '') + (item.content || '');
      return acc + estimateReadingTime(text);
    }, 0);
  }, [queueItems]);

  return (
    <PageContainer>
      <Header>
        <TitleGroup>
          <Title>Your reading queue</Title>
          {queueItems.length > 0 && (
            <Subtitle>
              [{queueItems.length} {queueItems.length === 1 ? 'article' : 'articles'} · {totalMinutes} min total]
            </Subtitle>
          )}
        </TitleGroup>
        {queueItems.length > 0 && (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Button
              size="small"
              startIcon={<FileDownloadIcon />}
              onClick={(e) => setExportAnchor(e.currentTarget)}
              aria-haspopup="menu"
              aria-expanded={Boolean(exportAnchor)}
              sx={{ textTransform: 'none', fontWeight: 560, fontSize: '0.875rem' }}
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
            <ClearButton onClick={() => dispatch(clearQueue())}>
              Clear all
            </ClearButton>
          </div>
        )}
      </Header>

      {queueItems.length > 0 ? (
        <Grid>
          {queueItems.map((article, index) => (
            <ArticleCard
              key={article.url + index}
              article={article}
              variant="compact"
            />
          ))}
        </Grid>
      ) : (
        <EmptyState
          title="Nothing queued yet"
          message="Use the clock icon on a story to keep it for later."
        />
      )}
    </PageContainer>
  );
};

export default ReadQueuePage;
