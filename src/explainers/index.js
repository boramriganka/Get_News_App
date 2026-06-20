import { estimateReadingTime } from '../utils/readingTime';
import { getCategory } from './categories';
import howChatGPTWorks from './posts/howChatGPTWorks';
import tokenPrediction from './posts/tokenPrediction';
import attentionTransformers from './posts/attentionTransformers';
import ragExplained from './posts/ragExplained';
import aiAgents from './posts/aiAgents';
import reactReRenders from './posts/reactReRenders';
import jsEventLoop from './posts/jsEventLoop';
import promisesAsync from './posts/promisesAsync';
import reactVsVue from './posts/reactVsVue';
import cursorAndClaude from './posts/cursorAndClaude';
import prReviewChecklist from './posts/prReviewChecklist';
import colorSystems from './posts/colorSystems';
import colorPaletteCaseStudy from './posts/colorPaletteCaseStudy';
import vueMigration from './posts/vueMigration';
import portfolioProjects from './posts/portfolioProjects';
import expensiveSecretToWinning from './posts/expensiveSecretToWinning';
import aiAgentDevopsReality from './posts/aiAgentDevopsReality';
import neuralNetworkPipeline from './posts/neuralNetworkPipeline';
import mlpCharacterLanguageModel from './posts/mlpCharacterLanguageModel';
import engineOfLearning from './posts/engineOfLearning';
import backpropNinjaManual from './posts/backpropNinjaManual';
import javascriptThisKeyword from './posts/javascriptThisKeyword';
import figmaCanvasArchitecture from './posts/figmaCanvasArchitecture';
import rustNoviceToConsultant from './posts/rustNoviceToConsultant';
import pavlovianHack from './posts/pavlovianHack';
import frontendArchitecturesAI from './posts/frontendArchitecturesAI';
import greatDecoupling from './posts/greatDecoupling';

const allExplainers = [
  howChatGPTWorks,
  tokenPrediction,
  attentionTransformers,
  ragExplained,
  aiAgents,
  reactReRenders,
  jsEventLoop,
  promisesAsync,
  reactVsVue,
  cursorAndClaude,
  prReviewChecklist,
  colorSystems,
  colorPaletteCaseStudy,
  vueMigration,
  portfolioProjects,
  expensiveSecretToWinning,
  aiAgentDevopsReality,
  neuralNetworkPipeline,
  mlpCharacterLanguageModel,
  engineOfLearning,
  backpropNinjaManual,
  javascriptThisKeyword,
  figmaCanvasArchitecture,
  rustNoviceToConsultant,
  pavlovianHack,
  frontendArchitecturesAI,
  greatDecoupling,
].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const getBySlug = (slug) => allExplainers.find((e) => e.slug === slug) || null;

export const getByCategory = (categoryId) =>
  allExplainers.filter((e) => e.category === categoryId);

export const getFeatured = () => allExplainers.filter((e) => e.featured);

export const explainerReadingTime = (explainer) => {
  const text = explainer.sections
    .map((s) => {
      if (!s.content) return '';
      if (typeof s.content === 'string') return s.content;
      return Object.values(s.content).join(' ');
    })
    .join(' ');
  return estimateReadingTime(text);
};

export const explainerCategory = (explainer) => getCategory(explainer.category);

export default allExplainers;
