import React from 'react';

export const INTERACTIVES = {
  TokenPipeline: React.lazy(() => import('./TokenPipeline')),
  TokenPredictor: React.lazy(() => import('./TokenPredictor')),
  AttentionMatrix: React.lazy(() => import('./AttentionMatrix')),
  RAGDemo: React.lazy(() => import('./RAGDemo')),
  AgentSteps: React.lazy(() => import('./AgentSteps')),
  RenderTree: React.lazy(() => import('./RenderTree')),
  EventLoop: React.lazy(() => import('./EventLoopModel')),
  PromiseTimeline: React.lazy(() => import('./PromiseTimeline')),
  ReactVueCompare: React.lazy(() => import('./ReactVueCompare')),
  AIDevWorkflow: React.lazy(() => import('./AIDevWorkflow')),
  PRChecklist: React.lazy(() => import('./PRChecklist')),
  ColorSystemsDemo: React.lazy(() => import('./ColorSystemsDemo')),
  ColorPaletteExplorer: React.lazy(() => import('./ColorPaletteExplorer')),
  VueMigration: React.lazy(() => import('./VueMigration')),
  PortfolioRubric: React.lazy(() => import('./PortfolioRubric')),
};

export const INTERACTIVE_IDS = Object.keys(INTERACTIVES);
