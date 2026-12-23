import howChatGPTWorks from "./explainers/howChatGPTWorks.js";
import ragExplained from "./explainers/ragExplained.js";
import attentionTransformers from "./explainers/attentionTransformers.js";
import { CATEGORIES, getCategory } from "./categories.js";

// Real explainer objects copied from src/explainers/posts (unmodified).
const ALL = [howChatGPTWorks, ragExplained, attentionTransformers];

export const getExplainer = (slug) => ALL.find((e) => e.slug === slug) || null;
export const getByCategory = (categoryId) =>
  ALL.filter((e) => e.category === categoryId);
export { CATEGORIES, getCategory };
export const allExplainers = ALL;
