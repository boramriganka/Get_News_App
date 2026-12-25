// Any part of the page can open the search panel, with words already in it.
export const OPEN_SEARCH = 'journal:search';
export const openSearch = (query = '') => window.dispatchEvent(new CustomEvent(OPEN_SEARCH, { detail: query }));
