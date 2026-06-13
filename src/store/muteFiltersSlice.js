import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';

const MAX_MUTES = 200;

const storage = createVersionedStorage({
  key: 'journal_mute_filters',
  version: 1,
  fallback: { items: [] },
  maxItems: MAX_MUTES,
  migrate: (envelope) => {
    const items = (envelope.data?.items ?? []).map((m) => ({
      ...m,
      type: m.type === 'phrase' ? 'keyword' : m.type,
    }));
    return { items };
  },
});

function uid() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const initialState = storage.load();

const muteFiltersSlice = createSlice({
  name: 'muteFilters',
  initialState,
  reducers: {
    muteSource(state, { payload }) {
      const value = String(payload ?? '').trim().toLowerCase();
      if (!value || state.items.some((m) => m.type === 'source' && m.value === value)) return;
      state.items.unshift({
        id: uid(),
        type: 'source',
        value,
        createdAt: new Date().toISOString(),
      });
      if (state.items.length > MAX_MUTES) state.items.length = MAX_MUTES;
    },
    muteKeyword(state, { payload }) {
      const value = String(payload ?? '').trim().toLowerCase();
      if (!value || state.items.some((m) => m.type === 'keyword' && m.value === value)) return;
      state.items.unshift({
        id: uid(),
        type: 'keyword',
        value,
        createdAt: new Date().toISOString(),
      });
      if (state.items.length > MAX_MUTES) state.items.length = MAX_MUTES;
    },
    unmute(state, { payload }) {
      state.items = state.items.filter((m) => m.id !== payload);
    },
    clearAllMutes(state) {
      state.items = [];
    },
  },
});

export const { muteSource, muteKeyword, unmute, clearAllMutes } = muteFiltersSlice.actions;
export default muteFiltersSlice.reducer;

export const selectMuteItems = (s) => s.MuteFilters?.items ?? [];

// Persist on every state change — wired into store.subscribe
export function persistMuteFilters(state) {
  storage.save(state);
}
