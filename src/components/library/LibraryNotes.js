import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectNotes, deleteNote } from '../../store/notesSlice';
import LibraryLayout from './LibraryLayout';

const EmptyMsg = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-base);
  font-style: italic;
  color: ${({ theme }) => theme.textMuted};
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.6rem 0.9rem;
  background: ${({ theme }) => theme.paperSoft};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: ${({ theme }) => theme.ink};
  margin-bottom: 2rem;
  outline: none;

  &:focus-visible {
    border-color: ${({ theme }) => theme.focus};
    outline: 2px solid ${({ theme }) => theme.focus};
    outline-offset: 0;
  }

  &::placeholder { color: ${({ theme }) => theme.textFaint}; }
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const NoteCard = styled.li`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  padding: 1.1rem 1.25rem;
  margin-bottom: 1rem;
  background: ${({ theme }) => theme.paperSoft};
`;

const NoteTitle = styled(Link)`
  display: block;
  font-family: var(--font-serif);
  font-size: var(--text-base);
  font-weight: 500;
  color: ${({ theme }) => theme.ink};
  margin-bottom: 0.5rem;
  line-height: 1.3;
  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const NoteText = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-sm);
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
  margin: 0 0 0.75rem;
  white-space: pre-wrap;
`;

const NoteActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const DeleteBtn = styled.button`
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

const LibraryNotes = () => {
  const notes = useSelector(selectNotes);
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');

  const filtered = notes.filter((n) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return n.text?.toLowerCase().includes(q) || n.articleTitle?.toLowerCase().includes(q);
  });

  return (
    <LibraryLayout>
      {notes.length === 0 ? (
        <EmptyMsg>No notes yet. Use the note button on any article to add a private note here.</EmptyMsg>
      ) : (
        <>
          <SearchInput
            type="search"
            placeholder="Search notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search notes"
          />
          {filtered.length === 0 ? (
            <EmptyMsg>No notes match "{search}".</EmptyMsg>
          ) : (
            <List>
              {filtered.map((note) => (
                <NoteCard key={note.id}>
                  <NoteTitle to={`/news/article/${encodeURIComponent(note.articleTitle || '')}`}>
                    {note.articleTitle || 'Untitled article'}
                  </NoteTitle>
                  <NoteText>{note.text}</NoteText>
                  <NoteActions>
                    <DeleteBtn
                      onClick={() => { if (window.confirm('Delete this note?')) dispatch(deleteNote(note.id)); }}
                      aria-label="Delete note"
                    >
                      Delete
                    </DeleteBtn>
                  </NoteActions>
                </NoteCard>
              ))}
            </List>
          )}
        </>
      )}
    </LibraryLayout>
  );
};

export default LibraryNotes;
