import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';

const storage = createVersionedStorage({
  key: 'journal_user_prefs',
  version: 3,
  fallback: { feedSort: 'api', feedLength: 'all', dedupe: true, fontSize: 'md', lineHeight: 'normal' },
  migrate: (envelope) => ({
    feedSort: envelope.data?.feedSort ?? 'api',
    feedLength: envelope.data?.feedLength ?? 'all',
    dedupe: envelope.data?.dedupe ?? true,
    fontSize: envelope.data?.fontSize ?? 'md',
    lineHeight: envelope.data?.lineHeight ?? 'normal',
  }),
});

const initialState = storage.load();

const userPrefsSlice = createSlice({
  name: 'userPrefs',
  initialState,
  reducers: {
    setFeedSort(state, { payload }) {
      state.feedSort = payload;
    },
    setFeedLength(state, { payload }) {
      state.feedLength = payload;
    },
    setDedupe(state, { payload }) {
      state.dedupe = payload;
    },
    setFontSize(state, { payload }) {
      state.fontSize = payload;
    },
    setLineHeight(state, { payload }) {
      state.lineHeight = payload;
    },
    resetPrefs() {
      return storage.load(); // re-reads fallback if not set
    },
  },
});

export const { setFeedSort, setFeedLength, setDedupe, setFontSize, setLineHeight, resetPrefs } = userPrefsSlice.actions;
export default userPrefsSlice.reducer;

export const selectUserPrefs = (s) => s.UserPrefs ?? { feedSort: 'api', fontSize: 'md', lineHeight: 'normal' };

export function persistUserPrefs(state) {
  storage.save(state);
}
