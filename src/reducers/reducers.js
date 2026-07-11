import { combineReducers } from "redux";
import fetchTech from "../reducers/fetch_tech";
import customSearch from "../reducers/custom_search";
import categoryReducer from "../reducers/category_reducer";
import searchReducer from "../reducers/search_reducer";
import bookmarksReducer from "../reducers/bookmarks_reducer";
import readQueueReducer from "../store/readQueueSlice";
import muteFiltersReducer from "../store/muteFiltersSlice";
import userPrefsReducer from "../store/userPrefsSlice";
import toastReducer from "../store/toastSlice";
import readingHistoryReducer from "../store/readingHistorySlice";
import notesReducer from "../store/notesSlice";
import highlightsReducer from "../store/highlightsSlice";
import followReducer from "../store/followSlice";

const reducers = combineReducers({
  FetchTech: fetchTech,
  CustomSearch: customSearch,
  CategoryNews: categoryReducer,
  Search: searchReducer,
  Bookmarks: bookmarksReducer,
  ReadQueue: readQueueReducer,
  MuteFilters: muteFiltersReducer,
  UserPrefs: userPrefsReducer,
  Toast: toastReducer,
  ReadingHistory: readingHistoryReducer,
  Notes: notesReducer,
  Highlights: highlightsReducer,
  Follow: followReducer,
});

export default reducers;
