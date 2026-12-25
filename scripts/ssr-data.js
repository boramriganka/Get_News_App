// Entry point compiled by esbuild for the prerender script.
// Only imports pure-data modules: no JSX, no browser APIs.
export {
  default as allExplainers,
  getBySlug,
  getByCategory,
  explainerCategory,
  groupPieces,
} from '../src/explainers/index.js';
export { CATEGORIES, getCategory } from '../src/explainers/categories.js';
export {
  default as blogPosts,
  AUTHOR,
  getPostBySlug,
  formatPostDate,
  postReadingTime,
} from '../src/data/blogPosts.js';
export { HOME_COPY, START_HERE } from '../src/explainers/homeCopy.js';
export { DEPTHS } from '../src/explainers/depths.js';
export { IDEA, SCENARIOS, run as runModel, caption } from '../src/explainers/models/eventLoop.js';
export { parseBlocks } from '../src/utils/richText.js';
export { labelsFor } from '../src/explainers/sectionLabels.js';
export { default as guides } from '../src/explainers/guides/all.js';
export { QUESTIONS, helpsToKnow, nextIn, related } from '../src/explainers/discover.js';
