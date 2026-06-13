import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';

const storage = createVersionedStorage({
  key: 'journal_user_prefs',
  version: 1,
  fallback: { feedSort: 'api', fontSize: 'md', lineHeight: 'normal' },
});

const initialState = storage.load();

const userPrefsSlice = createSlice({
  name: 'userPrefs',
  initialState,
  reducers: {
    setFeedSort(state, { payload }) {
      state.feedSort = payload;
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

export const { setFeedSort, setFontSize, setLineHeight, resetPrefs } = userPrefsSlice.actions;
export default userPrefsSlice.reducer;

export const selectUserPrefs = (s) => s.UserPrefs ?? { feedSort: 'api', fontSize: 'md', lineHeight: 'normal' };

export function persistUserPrefs(state) {
  storage.save(state);
}
