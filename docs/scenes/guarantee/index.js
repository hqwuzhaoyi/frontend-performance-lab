import { createSceneComponent } from '../../player/createSceneComponent.js';
import { budgetSteps, chunkSteps, closingSteps, releaseSteps, rumSteps } from './steps.js';

export const scenes = {
  rum: { steps: rumSteps, component: createSceneComponent(() => import('./Rum.vue')) },
  chunk: { steps: chunkSteps, component: createSceneComponent(() => import('./Chunk.vue')) },
  budget: { steps: budgetSteps, component: createSceneComponent(() => import('./Budget.vue')) },
  release: { steps: releaseSteps, component: createSceneComponent(() => import('./Release.vue')) },
  closing: { steps: closingSteps, component: createSceneComponent(() => import('./Closing.vue')) },
};
