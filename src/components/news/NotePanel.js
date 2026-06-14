import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import CloseIcon from '@mui/icons-material/Close';
import { saveNote, selectNoteForArticle } from '../../store/notesSlice';
import { deriveArticleId } from '../../utils/articleId';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 9100;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  pointer-events: ${({ $open }) => ($open ? 'auto' : 'none')};
  transition: opacity 0.25s;
`;

const Panel = styled.aside`
  position: fixed;
  top: 0;
  right: 0;
  height: 100%;
  width: min(420px, 100vw);
  background: ${({ theme }) => theme.body};
  border-left: 1px solid ${({ theme }) => theme.border};
  box-shadow: -10px 0 40px rgba(0, 0, 0, 0.15);
  z-index: 9101;
  display: flex;
  flex-direction: column;
  transform: translateX(${({ $open }) => ($open ? '0' : '100%')});
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const HeaderTitle = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text};
`;

const CloseBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  padding: 0.25rem;
  border-radius: 4px;

  &:hover { color: ${({ theme }) => theme.text}; }
`;

const ArticleRef = styled.div`
  padding: 1rem 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  .title {
    font-family: var(--font-serif);
    font-size: 1rem;
    line-height: 1.35;
    color: ${({ theme }) => theme.text};
    margin: 0 0 0.35rem;
  }
  .source {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const Editor = styled.textarea`
  flex: 1;
  resize: none;
  border: none;
  outline: none;
  background: transparent;
  padding: 1.5rem;
  font-family: var(--font-read);
  font-size: 1rem;
  line-height: 1.7;
  color: ${({ theme }) => theme.text};

  &::placeholder { color: ${({ theme }) => theme.textSecondary}; opacity: 0.7; }
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.textSecondary};
`;

// Slide-in note editor. The article stays visible behind the backdrop so the
// reader can reference it while writing. Auto-saves on a 600ms debounce and on
// close, mirroring the spec's "note panel is an aside, not a modal" intent.
const NotePanel = ({ article, open, onClose }) => {
  const dispatch = useDispatch();
  const articleId = article ? (article._id ?? deriveArticleId(article)) : null;
  const existing = useSelector(articleId ? selectNoteForArticle(articleId) : () => null);

  const [body, setBody] = useState('');
  const [savedAt, setSavedAt] = useState(null);
  const textareaRef = useRef(null);
  const debounceRef = useRef(null);

  // Load the existing note body whenever the panel opens for an article.
  useEffect(() => {
    if (open) {
      setBody(existing?.body ?? '');
      setSavedAt(existing?.updatedAt ?? null);
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, articleId]);

  const persist = useCallback(
    (text) => {
      if (!article) return;
      dispatch(saveNote({ article, body: text }));
      setSavedAt(new Date().toISOString());
    },
    [article, dispatch]
  );

  const handleChange = (e) => {
    const text = e.target.value;
    setBody(text);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => persist(text), 600);
  };

  const handleClose = useCallback(() => {
    clearTimeout(debounceRef.current);
    persist(body);
    onClose();
  }, [body, persist, onClose]);

  // Escape closes (and saves)
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') handleClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, handleClose]);

  if (!article) return null;

  return (
    <>
      <Backdrop $open={open} onClick={handleClose} />
      <Panel
        $open={open}
        role="dialog"
        aria-label="Article note"
        aria-modal="false"
      >
        <Header>
          <HeaderTitle>Note</HeaderTitle>
          <CloseBtn onClick={handleClose} aria-label="Close note">
            <CloseIcon sx={{ fontSize: 20 }} />
          </CloseBtn>
        </Header>
        <ArticleRef>
          <p className="title">{article.title}</p>
          {article.source?.name && <span className="source">{article.source.name}</span>}
        </ArticleRef>
        <Editor
          ref={textareaRef}
          value={body}
          onChange={handleChange}
          placeholder="Write your thoughts on this article… (saved automatically)"
          aria-label="Note text"
        />
        <Footer>
          <span>{body.trim() ? `${body.trim().split(/\s+/).length} words` : 'Empty notes are discarded'}</span>
          <span>{savedAt ? `Saved ${new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</span>
        </Footer>
      </Panel>
    </>
  );
};

export default NotePanel;
