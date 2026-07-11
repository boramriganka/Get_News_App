import { safeGetJSON } from '../utils/versionedStorage';

const initialState = {
    bookmarks: safeGetJSON('journal_bookmarks', []) || []
};

const bookmarksReducer = (state = initialState, action) => {
    switch (action.type) {
        case 'TOGGLE_BOOKMARK': {
            const article = action.payload;
            const isBookmarked = state.bookmarks.find(b => b.title === article.title);
            let newBookmarks;

            if (isBookmarked) {
                newBookmarks = state.bookmarks.filter(b => b.title !== article.title);
            } else {
                newBookmarks = [...state.bookmarks, article];
            }

            localStorage.setItem('journal_bookmarks', JSON.stringify(newBookmarks));
            return {
                ...state,
                bookmarks: newBookmarks
            };
        }
        // Import/restore: merge incoming items, skipping any already present by title.
        case 'RESTORE_BOOKMARKS_MERGE': {
            const incoming = Array.isArray(action.payload) ? action.payload : [];
            const titles = new Set(state.bookmarks.map(b => b.title));
            const merged = [...state.bookmarks, ...incoming.filter(a => a.title && !titles.has(a.title))];
            localStorage.setItem('journal_bookmarks', JSON.stringify(merged));
            return { ...state, bookmarks: merged };
        }
        // Import/restore: replace the entire bookmark set.
        case 'RESTORE_BOOKMARKS_REPLACE': {
            const next = Array.isArray(action.payload) ? action.payload : [];
            localStorage.setItem('journal_bookmarks', JSON.stringify(next));
            return { ...state, bookmarks: next };
        }
        default:
            return state;
    }
};

export default bookmarksReducer;
