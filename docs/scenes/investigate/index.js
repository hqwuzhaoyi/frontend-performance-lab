import { createSceneComponent } from '../../player/createSceneComponent.js';
import { sceneSteps } from '../sceneSteps.js';

export const scenes = {
  waterfall: {
    component: createSceneComponent(() => import('./Waterfall.vue')),
    steps: sceneSteps('waterfall', [{ duration: 6500 }, { duration: 4800 }, { duration: 7200 }]),
  },
  loading: {
    component: createSceneComponent(() => import('./Loading.vue')),
    steps: sceneSteps('loading', [{ duration: 6200 }, { duration: 6800 }, { duration: 6800 }]),
  },
  inp: {
    component: createSceneComponent(() => import('./Inp.vue')),
    steps: sceneSteps('inp', [{ duration: 2375 }, { duration: 1800 }, { duration: 1800 }, { duration: 1800 }]),
  },
  pdf: {
    component: createSceneComponent(() => import('./Pdf.vue')),
    steps: sceneSteps('pdf', 3, { duration: 1800 }),
  },
  tradeoff: {
    component: createSceneComponent(() => import('./Tradeoff.vue')),
    steps: sceneSteps('tradeoff', 3, { duration: 1800 }),
  },
};
