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
  TokenizerLab: React.lazy(() => import('./TokenizerLab')),
  ClosureLab: React.lazy(() => import('./ClosureLab')),
  KeysLab: React.lazy(() => import('./KeysLab')),
  VitalsLab: React.lazy(() => import('./VitalsLab')),
  RenderPathLab: React.lazy(() => import('./RenderPathLab')),
  ReactivityLab: React.lazy(() => import('./ReactivityLab')),
  ExpertsLab: React.lazy(() => import('./ExpertsLab')),
};

export const INTERACTIVE_IDS = Object.keys(INTERACTIVES);
