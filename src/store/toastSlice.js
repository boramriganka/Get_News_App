import { createSlice } from '@reduxjs/toolkit';

function uid() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const toastSlice = createSlice({
  name: 'toast',
  initialState: { items: [] },
  reducers: {
    showToast(state, { payload }) {
      state.items.push({
        id: uid(),
        message: payload.message,
        undoAction: payload.undoAction ?? null,
        duration: payload.duration ?? 4000,
      });
    },
    dismissToast(state, { payload }) {
      state.items = state.items.filter((t) => t.id !== payload);
    },
  },
});

export const { showToast, dismissToast } = toastSlice.actions;
export default toastSlice.reducer;

export const selectToasts = (s) => s.Toast?.items ?? [];
