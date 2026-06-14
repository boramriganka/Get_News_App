import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';
import { deriveArticleId } from '../utils/articleId';

const MAX_HIGHLIGHTS = 1000;

const storage = createVersionedStorage({
  key: 'journal_highlights',
  version: 1,
  fallback: { items: [] },
  maxItems: MAX_HIGHLIGHTS,
});

const initialState = storage.load();

function uid() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `hl_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

// Highlights store the exact selected text (not DOM offsets) so they survive
// minor content changes. Tied to an article by its stable _id.
const highlightsSlice = createSlice({
  name: 'highlights',
  initialState,
  reducers: {
    addHighlight(state, { payload }) {
      const { article, text } = payload;
      if (!article) return;
      const quote = String(text ?? '').trim();
      if (quote.length < 4) return;
      const articleId = article._id ?? deriveArticleId(article);
      // De-dupe identical quote on the same article
      if (state.items.some((h) => h.articleId === articleId && h.text === quote)) return;
      state.items.unshift({
        id: uid(),
        articleId,
        articleTitle: article.title ?? 'Untitled',
        articleUrl: article.url ?? '',
        source: { name: article.source?.name ?? '' },
        text: quote,
        createdAt: new Date().toISOString(),
      });
      if (state.items.length > MAX_HIGHLIGHTS) state.items.length = MAX_HIGHLIGHTS;
    },
    deleteHighlight(state, { payload }) {
      state.items = state.items.filter((h) => h.id !== payload);
    },
    clearHighlights(state) {
      state.items = [];
    },
  },
});

export const { addHighlight, deleteHighlight, clearHighlights } = highlightsSlice.actions;
export default highlightsSlice.reducer;

export const selectHighlights = (s) => s.Highlights?.items ?? [];
export const selectHighlightsForArticle = (articleId) => (s) =>
  (s.Highlights?.items ?? []).filter((h) => h.articleId === articleId);

export function persistHighlights(state) {
  storage.save(state);
}
