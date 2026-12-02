import { sceneSteps } from '../sceneSteps.js';

export const steps = sceneSteps('vitals', [
  { detail: '更大的合格主图绘制后，取代标题成为 LCP 候选。' },
  { detail: '一次交互的示意。整页 INP 涵盖整个访问期间的合格交互。' },
  { detail: 'CLS 记录意外布局偏移，数值没有时间单位。' },
  { detail: '自定义业务里程碑：订单数据、权限和核心操作均已可用。' },
], { duration: 1250 });
