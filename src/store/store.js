import { thunk } from "redux-thunk";
import { applyMiddleware, legacy_createStore as createStore } from "redux";
import Reducers from "../reducers/reducers";
import { deriveArticleId } from '../utils/articleId';
import { persistMuteFilters } from './muteFiltersSlice';
import { persistUserPrefs } from './userPrefsSlice';
import { persistReadingHistory } from './readingHistorySlice';
import { persistNotes } from './notesSlice';
import { persistHighlights } from './highlightsSlice';
import { persistFollows } from './followSlice';

// One-time migration: add _id to pre-Phase-0 saved articles.
// Runs before createStore so the store initialises with migrated data.
function migratePrePhase0LocalStorage() {
  ['journal_bookmarks', 'journal_read_queue'].forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.items) ? parsed.items : [];
      if (items.length === 0 || items[0]?._id) return; // already migrated
      const migrated = items.map((a) => ({ ...a, _id: deriveArticleId(a) }));
      if (Array.isArray(parsed)) {
        localStorage.setItem(key, JSON.stringify(migrated));
      } else {
        localStorage.setItem(key, JSON.stringify({ ...parsed, items: migrated }));
      }
    } catch {
      // Non-fatal: old data stays; newly saved items will have _id
    }
  });
}

migratePrePhase0LocalStorage();


//--- MIDDLEWARE
const middleware = applyMiddleware(thunk);


//--- STORE
const store = createStore(Reducers, middleware);

store.subscribe(() => {
  const state = store.getState();
  // ReadQueue: plain array (existing format preserved for backwards compat)
  try {
    localStorage.setItem('journal_read_queue', JSON.stringify(state.ReadQueue.items));
  } catch { /* QuotaExceededError handled by versionedStorage slices */ }

  persistMuteFilters(state.MuteFilters);
  persistUserPrefs(state.UserPrefs);
  persistReadingHistory(state.ReadingHistory);
  persistNotes(state.Notes);
  persistHighlights(state.Highlights);
  persistFollows(state.Follow);
});

export default store;
