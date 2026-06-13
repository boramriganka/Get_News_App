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
      const entry = {
        _id: id,
        title: article.title,
        url: article.url ?? '',
        source: { name: article.source?.name ?? '' },
        publishedAt: article.publishedAt ?? null,
        readAt: new Date().toISOString(),
        matchedTopics: Array.isArray(article.matchedTopics) ? article.matchedTopics : [],
      };
      // Dedupe by _id: drop any prior entry, then prepend the fresh one
      state.items = state.items.filter((it) => it._id !== id);
      state.items.unshift(entry);
      if (state.items.length > MAX_HISTORY) state.items.length = MAX_HISTORY;
    },
    clearHistory(state) {
      state.items = [];
    },
  },
});

export const { markRead, clearHistory } = readingHistorySlice.actions;
export default readingHistorySlice.reducer;

export const selectReadingHistory = (s) => s.ReadingHistory?.items ?? [];

export function persistReadingHistory(state) {
  storage.save(state);
}
