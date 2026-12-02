import { createSceneComponent } from '../../player/createSceneComponent.js';
import { steps as milestones } from './milestones.js';
import { steps as vitals } from './vitals.js';
import { steps as lcp } from './lcp.js';
import { steps as business } from './business.js';

export const scenes = {
  milestones: { steps: milestones, component: createSceneComponent(() => import('./Milestones.vue')) },
  vitals: { steps: vitals, component: createSceneComponent(() => import('./Vitals.vue')) },
  lcp: { steps: lcp, component: createSceneComponent(() => import('./Lcp.vue')) },
  business: { steps: business, component: createSceneComponent(() => import('./Business.vue')) },
};
