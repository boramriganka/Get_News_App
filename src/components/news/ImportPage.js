import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { useDispatch } from 'react-redux';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { parseArchive } from '../../utils/importArchive';
import { addToQueue } from '../../store/readQueueSlice';
import { saveNote } from '../../store/notesSlice';
import { addHighlight } from '../../store/highlightsSlice';
import { showToast } from '../../store/toastSlice';
import { FEATURES } from '../../config/features';

const PageContainer = styled.div`
  max-width: 720px;
  margin: 0 auto;
  padding: 3rem 1.5rem 6rem;
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  margin: 0 0 0.5rem;
`;

const Intro = styled.p`
  font-family: var(--font-read);
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2.5rem;
`;

const DropZone = styled.button`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 3rem 1.5rem;
  border: 2px dashed ${({ theme, $drag }) => ($drag ? theme.accent : theme.border)};
  border-radius: 12px;
  background: ${({ theme, $drag }) => ($drag ? `${theme.accent}0d` : 'transparent')};
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  transition: all 0.15s;

  &:hover { border-color: ${({ theme }) => theme.accent}; color: ${({ theme }) => theme.text}; }
`;

const ErrorBox = styled.div`
  margin-top: 1.5rem;
  padding: 1rem 1.25rem;
  border-radius: 8px;
  background: #e5484d18;
  border-left: 3px solid #e5484d;
  font-family: var(--font-read);
  font-size: 0.9rem;
  color: ${({ theme }) => theme.text};
`;

const Preview = styled.div`
  margin-top: 2rem;
  padding: 1.5rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
`;

const PreviewTitle = styled.h2`
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0 0 1rem;
  color: ${({ theme }) => theme.text};
`;

const CountRow = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0;
  font-family: var(--font-read);
  font-size: 0.95rem;
  color: ${({ theme }) => theme.text};
  cursor: pointer;

  input { width: 16px; height: 16px; accent-color: ${({ theme }) => theme.accent}; }
  .count { margin-left: auto; font-family: var(--font-mono); font-size: 0.8rem; color: ${({ theme }) => theme.textSecondary}; }
`;

const ModeRow = styled.div`
  display: flex;
  gap: 0.5rem;
  margin: 1.25rem 0;
`;

const ModeBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  flex: 1;
  padding: 0.7rem;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  background: ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  color: ${({ theme, $active }) => ($active ? '#fff' : theme.textSecondary)};
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;

  small { display: block; text-transform: none; font-weight: 400; opacity: 0.85; margin-top: 0.2rem; letter-spacing: 0; }
`;

const ImportBtn = styled.button`
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.9rem;
  border: none;
  border-radius: 8px;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.body};
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;

  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

// Phase 5 — restore bookmarks / read queue / notes / highlights from a Journal
// export file. All processing is local; nothing leaves the browser.
const ImportPage = () => {
  const dispatch = useDispatch();
  const fileRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState(null);
  const [archive, setArchive] = useState(null);
  const [mode, setMode] = useState('merge'); // merge | replace
  const [selected, setSelected] = useState({ bookmarks: true, readQueue: true, notes: true, highlights: true });

  const readFile = (file) => {
    setError(null);
    setArchive(null);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseArchive(reader.result);
      if (!parsed.ok) { setError(parsed.error); return; }
      setArchive(parsed);
      setSelected({
        bookmarks: parsed.counts.bookmarks > 0,
        readQueue: parsed.counts.readQueue > 0,
        notes: parsed.counts.notes > 0,
        highlights: parsed.counts.highlights > 0,
      });
    };
    reader.onerror = () => setError('Could not read the file.');
    reader.readAsText(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    readFile(e.dataTransfer.files?.[0]);
  };

  const toggle = (key) => setSelected((s) => ({ ...s, [key]: !s[key] }));

  const runImport = () => {
    if (!archive) return;
    let restored = 0;

    if (selected.bookmarks && archive.bookmarks.length) {
      dispatch({
        type: mode === 'replace' ? 'RESTORE_BOOKMARKS_REPLACE' : 'RESTORE_BOOKMARKS_MERGE',
        payload: archive.bookmarks,
      });
      restored += archive.bookmarks.length;
    }
    if (selected.readQueue && archive.readQueue.length) {
      // addToQueue de-dupes by url; merge and replace behave the same for queue
      archive.readQueue.forEach((a) => dispatch(addToQueue(a)));
      restored += archive.readQueue.length;
    }
    if (selected.notes && archive.notes.length) {
      archive.notes.forEach((n) =>
        dispatch(saveNote({
          article: { _id: n.articleId, title: n.articleTitle, url: n.articleUrl, source: n.source },
          body: n.body,
        }))
      );
      restored += archive.notes.length;
    }
    if (selected.highlights && archive.highlights.length) {
      archive.highlights.forEach((h) =>
        dispatch(addHighlight({
          article: { _id: h.articleId, title: h.articleTitle, url: h.articleUrl, source: h.source },
          text: h.text,
        }))
      );
      restored += archive.highlights.length;
    }

    dispatch(showToast({ message: `Imported ${restored} item${restored === 1 ? '' : 's'}`, duration: 2500 }));
    setArchive(null);
  };

  const nothingSelected = !archive || !Object.entries(selected).some(([k, v]) => v && archive.counts[k] > 0);

  return (
    <PageContainer>
      <Title>Import Journal Archive</Title>
      <Intro>
        Restore bookmarks, your read queue, notes, and highlights from a file you previously
        exported. Everything is processed in your browser — nothing is uploaded.
      </Intro>

      <DropZone
        $drag={drag}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
      >
        <UploadFileIcon sx={{ fontSize: 32 }} />
        Drop a journal-*.json file here, or click to choose
      </DropZone>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        style={{ display: 'none' }}
        onChange={(e) => readFile(e.target.files?.[0])}
      />

      {error && <ErrorBox>{error}</ErrorBox>}

      {archive && (
        <Preview>
          <PreviewTitle>
            Found {archive.type} export{archive.exportedAt ? ` · ${new Date(archive.exportedAt).toLocaleDateString()}` : ''}
          </PreviewTitle>

          {archive.counts.bookmarks > 0 && (
            <CountRow>
              <input type="checkbox" checked={selected.bookmarks} onChange={() => toggle('bookmarks')} />
              Bookmarks <span className="count">{archive.counts.bookmarks}</span>
            </CountRow>
          )}
          {archive.counts.readQueue > 0 && (
            <CountRow>
              <input type="checkbox" checked={selected.readQueue} onChange={() => toggle('readQueue')} />
              Read queue <span className="count">{archive.counts.readQueue}</span>
            </CountRow>
          )}
          {archive.counts.notes > 0 && (
            <CountRow>
              <input type="checkbox" checked={selected.notes} onChange={() => toggle('notes')} />
              Notes <span className="count">{archive.counts.notes}</span>
            </CountRow>
          )}
          {archive.counts.highlights > 0 && (
            <CountRow>
              <input type="checkbox" checked={selected.highlights} onChange={() => toggle('highlights')} />
              Highlights <span className="count">{archive.counts.highlights}</span>
            </CountRow>
          )}

          <ModeRow>
            <ModeBtn $active={mode === 'merge'} onClick={() => setMode('merge')}>
              Merge<small>Keep existing, add new</small>
            </ModeBtn>
            <ModeBtn $active={mode === 'replace'} onClick={() => setMode('replace')}>
              Replace<small>Overwrite bookmarks</small>
            </ModeBtn>
          </ModeRow>

          <ImportBtn onClick={runImport} disabled={nothingSelected}>
            Import selected
          </ImportBtn>
        </Preview>
      )}
    </PageContainer>
  );
};

export default FEATURES.importArchive ? ImportPage : () => null;
