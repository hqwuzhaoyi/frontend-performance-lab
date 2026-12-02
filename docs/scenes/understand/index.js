import { createSceneComponent } from '../../player/createSceneComponent.js';
import { opening, journey, render, order } from './steps.js';

export const scenes = {
  opening: { steps: opening, component: createSceneComponent(() => import('./OpeningScene.vue')) },
  lifecycle: { steps: journey, component: createSceneComponent(() => import('./LifecycleScene.vue')) },
  render: { steps: render, component: createSceneComponent(() => import('./RenderScene.vue')) },
  order: { steps: order, component: createSceneComponent(() => import('./OrderScene.vue')) },
};
