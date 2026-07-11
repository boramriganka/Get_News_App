import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';
import { deriveArticleId } from '../utils/articleId';

const MAX_HISTORY = 1000;

const storage = createVersionedStorage({
  key: 'journal_read_history',
  version: 1,
  fallback: { items: [] },
  maxItems: MAX_HISTORY,
});

const initialState = storage.load();

const readingHistorySlice = createSlice({
  name: 'readingHistory',
  initialState,
  reducers: {
    markRead(state, { payload }) {
      const article = payload;
      if (!article || !article.title) return;
      const id = article._id ?? deriveArticleId(article);
      const existing = state.items.find((it) => it._id === id);
      const entry = {
        _id: id,
        title: article.title,
        url: article.url ?? '',
        source: { name: article.source?.name ?? '' },
        publishedAt: article.publishedAt ?? null,
        readAt: new Date().toISOString(),
        matchedTopics: Array.isArray(article.matchedTopics) ? article.matchedTopics : [],
        scrollRatio: existing?.scrollRatio ?? null,
        completed: existing?.completed ?? false,
      };
      // Dedupe by _id: drop any prior entry, then prepend the fresh one
      state.items = state.items.filter((it) => it._id !== id);
      state.items.unshift(entry);
      if (state.items.length > MAX_HISTORY) state.items.length = MAX_HISTORY;
    },
    // PRD §9.7: save approximate scroll position (0–1) when 10–89% read
    saveScrollPosition(state, { payload: { id, scrollRatio } }) {
      const item = state.items.find((it) => it._id === id);
      if (item && !item.completed) item.scrollRatio = scrollRatio;
    },
    // PRD §9.7: clear position when 90%+ read (article complete)
    markCompleted(state, { payload: id }) {
      const item = state.items.find((it) => it._id === id);
      if (item) { item.completed = true; item.scrollRatio = null; }
    },
    clearHistory(state) {
      state.items = [];
    },
  },
});

export const { markRead, saveScrollPosition, markCompleted, clearHistory } =
  readingHistorySlice.actions;
export default readingHistorySlice.reducer;

export const selectReadingHistory = (s) => s.ReadingHistory?.items ?? [];

export function persistReadingHistory(state) {
  storage.save(state);
}
