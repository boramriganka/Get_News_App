import { createSelector } from '@reduxjs/toolkit';
import { deriveArticleId } from '../utils/articleId';

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function isValidArticle(a) {
  return (
    a !== null &&
    typeof a === 'object' &&
    typeof a.title === 'string' &&
    a.title.trim().length > 0 &&
    (typeof a.url === 'string' || typeof a.link === 'string')
  );
}

/**
 * Memoised selector that unions articles from all news slices and deduplicates by _id.
 * Safe against undefined slices, non-array values, and malformed articles.
 */
export const selectAllArticles = createSelector(
  [
    (s) => safeArray(s.FetchTech?.techNews),
    (s) => {
      const cats = s.CategoryNews?.categoryNews;
      if (!cats || typeof cats !== 'object') return [];
      return Object.values(cats).reduce((acc, val) => acc.concat(safeArray(val)), []);
    },
    (s) => safeArray(s.Search?.searchResults),
    (s) => safeArray(s.CustomSearch?.customNews),
  ],
  (tech, categories, search, custom) => {
    const all = [...tech, ...categories, ...search, ...custom];
    const seen = new Set();
    return all.filter((a) => {
      if (!isValidArticle(a)) return false;
      const id = a._id ?? deriveArticleId(a);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }
);
