import { lessonSteps } from '../course/catalog.js';

export function sceneSteps(visual, countOrConfig, shared = {}) {
  const config = Array.isArray(countOrConfig) ? countOrConfig : null;
  const expectedCount = config?.length ?? countOrConfig;
  const steps = lessonSteps(visual);
  if (steps.length !== expectedCount) {
    throw new Error(`Scene "${visual}" expects ${expectedCount} Markdown steps, found ${steps.length}`);
  }
  return steps.map((step, index) => ({ ...shared, ...config?.[index], ...step }));
}
