import { sceneSteps } from '../sceneSteps.js';

export const detail = '示意数据。LCP 与业务就绪的先后取决于本次访问。';

// Navigation-relative timestamps in the order-page illustration.
export const steps = sceneSteps('milestones', [
  { time: 0 },
  { time: 200 },
  { time: 650 },
  { time: 1600 },
  { time: 2850 },
], { duration: 1000, detail });
