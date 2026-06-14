import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';
import { deriveArticleId } from '../utils/articleId';

const MAX_NOTES = 500;

const storage = createVersionedStorage({
  key: 'journal_notes',
  version: 1,
  fallback: { items: [] },
  maxItems: MAX_NOTES,
});

const initialState = storage.load();

function uid() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `note_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

// Notes are tied to an article by its stable Phase-0 _id. One note per article
// (the panel edits a single note body); saving again updates in place.
const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    saveNote(state, { payload }) {
      const { article, body } = payload;
      if (!article) return;
      const articleId = article._id ?? deriveArticleId(article);
      const text = String(body ?? '');
      const now = new Date().toISOString();
      const existing = state.items.find((n) => n.articleId === articleId);

      if (existing) {
        if (text.trim() === '') {
          // Emptying the note deletes it
          state.items = state.items.filter((n) => n.articleId !== articleId);
        } else {
          existing.body = text;
          existing.updatedAt = now;
          // Move to top as most-recently-touched
          state.items = [existing, ...state.items.filter((n) => n.articleId !== articleId)];
        }
        return;
      }

      if (text.trim() === '') return;
      state.items.unshift({
        id: uid(),
        articleId,
        articleTitle: article.title ?? 'Untitled',
        articleUrl: article.url ?? '',
        source: { name: article.source?.name ?? '' },
        body: text,
        createdAt: now,
        updatedAt: now,
      });
      if (state.items.length > MAX_NOTES) state.items.length = MAX_NOTES;
    },
    deleteNote(state, { payload }) {
      state.items = state.items.filter((n) => n.id !== payload);
    },
    clearNotes(state) {
      state.items = [];
    },
  },
});

export const { saveNote, deleteNote, clearNotes } = notesSlice.actions;
export default notesSlice.reducer;

export const selectNotes = (s) => s.Notes?.items ?? [];
export const selectNoteForArticle = (articleId) => (s) =>
  (s.Notes?.items ?? []).find((n) => n.articleId === articleId) ?? null;

export function persistNotes(state) {
  storage.save(state);
}
