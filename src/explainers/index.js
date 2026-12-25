import { estimateReadingTime } from '../utils/readingTime';
import { DEPTHS } from './depths';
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
import closuresAndScope from './posts/closuresAndScope';
import reactReconciliationFiber from './posts/reactReconciliationFiber';
import coreWebVitals from './posts/coreWebVitals';
import browserRenderingPipeline from './posts/browserRenderingPipeline';
import vueReactivityInternals from './posts/vueReactivityInternals';
import tokenizationDeepDive from './posts/tokenizationDeepDive';
import mixtureOfExperts from './posts/mixtureOfExperts';
import servingManyPeople from './posts/servingManyPeople';
import smallerNumbers from './posts/smallerNumbers';
import fixingRetrieval from './posts/fixingRetrieval';
import secretsInSearch from './posts/secretsInSearch';
import teachOrTell from './posts/teachOrTell';
import safeAgents from './posts/safeAgents';
import didItGetBetter from './posts/didItGetBetter';
import cheaperAnswers from './posts/cheaperAnswers';
import whatComesFirst from './posts/whatComesFirst';
import onCallHelper from './posts/onCallHelper';
import paperMetaRootCause from './posts/paperMetaRootCause';
import paperUberQueryGpt from './posts/paperUberQueryGpt';
import paperDoorDashSupport from './posts/paperDoorDashSupport';
import paperLinkedInAssistant from './posts/paperLinkedInAssistant';
import paperAnthropicResearch from './posts/paperAnthropicResearch';
import paperFrugalGpt from './posts/paperFrugalGpt';
import paperYoutubeRecs from './posts/paperYoutubeRecs';
import editingTogether from './posts/editingTogether';
import draggingShapes from './posts/draggingShapes';
import samePostTwice from './posts/samePostTwice';
import longLists from './posts/longLists';
import wallOfPictures from './posts/wallOfPictures';
import buyTwice from './posts/buyTwice';
import whereState from './posts/whereState';
import staleSearch from './posts/staleSearch';
import fifthTask from './posts/fifthTask';
import halfACharacter from './posts/halfACharacter';
import slowDown from './posts/slowDown';
import lostUpdate from './posts/lostUpdate';
import slowFew from './posts/slowFew';
import { GUIDES } from './guides';
import focusTimers from './stories/focusTimers';
import guestList from './stories/guestList';
import kiteDay from './stories/kiteDay';

// A story is read once, from top to bottom, with the pieces in it.
const storyWords = (s) => [...s.opening, ...s.scenes.flatMap((x) => [x.title, ...x.say, ...(x.then || []), ...(x.under || []), ...(x.more || []).flat()])].join(' ');

// Minutes to read a piece at its longest single depth. Nobody reads all three
// at once, so they are not added up.
const readingTimeOf = (explainer) =>
  Math.max(...DEPTHS.map(({ id }) => estimateReadingTime(
    explainer.sections
      .map(({ content, items }) => (typeof content === 'string' ? content : content?.[id] || (items || []).flat().join(' ')))
      .join(' ')
  )));

const allExplainers = [
  editingTogether,
  draggingShapes,
  samePostTwice,
  longLists,
  wallOfPictures,
  buyTwice,
  whereState,
  staleSearch,
  fifthTask,
  halfACharacter,
  slowDown,
  lostUpdate,
  slowFew,
  servingManyPeople,
  smallerNumbers,
  fixingRetrieval,
  secretsInSearch,
  teachOrTell,
  safeAgents,
  didItGetBetter,
  cheaperAnswers,
  whatComesFirst,
  onCallHelper,
  paperMetaRootCause,
  paperUberQueryGpt,
  paperDoorDashSupport,
  paperLinkedInAssistant,
  paperAnthropicResearch,
  paperFrugalGpt,
  paperYoutubeRecs,
  closuresAndScope,
  reactReconciliationFiber,
  coreWebVitals,
  browserRenderingPipeline,
  vueReactivityInternals,
  tokenizationDeepDive,
  mixtureOfExperts,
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
]
  .map((e) => ({ ...e, readingTime: readingTimeOf(e) }))
  .concat(GUIDES, [focusTimers, guestList, kiteDay].map((s) => ({ ...s, readingTime: estimateReadingTime(storyWords(s)) + 4 })))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const getBySlug = (slug) => allExplainers.find((e) => e.slug === slug) || null;

export const getByCategory = (categoryId) =>
  allExplainers.filter((e) => e.category === categoryId);

// Within a topic, full guides come first and other people's papers last.
export const groupPieces = (pieces) => {
  const of = (kind) => pieces.filter((e) => e.kind === kind);
  const groups = [
    { title: 'A story to walk through', pieces: of('story') },
    { title: 'Full guides', pieces: of('guide') },
    { title: of('paper').length ? 'Ideas' : 'Short pieces', pieces: of(undefined) },
    { title: 'Papers and write-ups', pieces: of('paper') },
  ].filter((g) => g.pieces.length);
  return groups.length > 1 ? groups : [{ title: null, pieces }];
};

export const getFeatured = () => allExplainers.filter((e) => e.featured);

export const explainerCategory = (explainer) => getCategory(explainer.category);

export default allExplainers;
