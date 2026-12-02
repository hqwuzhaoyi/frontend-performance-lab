import { sceneSteps } from '../sceneSteps.js';

export const rumSteps = sceneSteps('rum', 3, { duration: 600 });
export const chunkSteps = sceneSteps('chunk', 3, { duration: 3300 });
export const budgetSteps = sceneSteps('budget', 3, { duration: 740 });
export const releaseSteps = sceneSteps('release', 3, { duration: 860 });

export const closingSteps = sceneSteps('closing', [
  { diagramLabel: 'URL → 像素' },
  { diagramLabel: 'LCP / INP / 业务' },
  { diagramLabel: '真实场景与证据' },
  { diagramLabel: '复测和收益' },
  { diagramLabel: '预算 / 灰度 / 回滚' },
], { duration: 600 });
