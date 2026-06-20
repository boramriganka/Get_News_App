import { createSlice } from '@reduxjs/toolkit';
import { createVersionedStorage } from '../utils/versionedStorage';

const storage = createVersionedStorage({
  key: 'journal_follows',
  version: 1,
  fallback: { topics: [], publications: [], developingStories: [] },
});

const initialState = storage.load();

const followSlice = createSlice({
  name: 'follow',
  initialState,
  reducers: {
    toggleFollowTopic(state, { payload: topicId }) {
      const idx = state.topics.indexOf(topicId);
      if (idx >= 0) state.topics.splice(idx, 1);
      else state.topics.push(topicId);
    },
    toggleFollowPublication(state, { payload: pubId }) {
      const idx = state.publications.indexOf(pubId);
      if (idx >= 0) state.publications.splice(idx, 1);
      else state.publications.push(pubId);
    },
    toggleFollowStory(state, { payload: storyId }) {
      const idx = state.developingStories.indexOf(storyId);
      if (idx >= 0) state.developingStories.splice(idx, 1);
      else state.developingStories.push(storyId);
    },
  },
});

export const { toggleFollowTopic, toggleFollowPublication, toggleFollowStory } =
  followSlice.actions;

export default followSlice.reducer;

export const selectFollowedTopics = (s) => s.Follow?.topics ?? [];
export const selectFollowedPublications = (s) => s.Follow?.publications ?? [];
export const selectFollowedStories = (s) => s.Follow?.developingStories ?? [];
export const selectIsFollowingTopic = (id) => (s) => (s.Follow?.topics ?? []).includes(id);
export const selectIsFollowingPublication = (id) => (s) => (s.Follow?.publications ?? []).includes(id);

export function persistFollows(state) {
  storage.save(state);
}
