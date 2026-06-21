// Entry point compiled by esbuild for the prerender script.
// Only imports pure-data modules — no JSX, no browser APIs.
export {
  default as allExplainers,
  getBySlug,
  getByCategory,
  explainerCategory,
} from '../src/explainers/index.js';
export { CATEGORIES, getCategory } from '../src/explainers/categories.js';
export {
  default as blogPosts,
  AUTHOR,
  getPostBySlug,
  formatPostDate,
  postReadingTime,
} from '../src/data/blogPosts.js';
