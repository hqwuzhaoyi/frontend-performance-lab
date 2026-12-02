import { sceneSteps } from '../sceneSteps.js';

const detail = '进入订单页时记录起点。权限确认、首屏提交、查询处理器绑定后，用同一个条件开放按钮并记录终点。本机实验结果与教学时钟分开显示。';
const code = `performance.mark('orders:start');
await permissions;\nawait renderFirstOrders();\nbindOrderQuery();
performance.mark('orders:ready');
performance.measure(
  'orders:business-ready',
  'orders:start', 'orders:ready'
);`;

export const steps = sceneSteps('business', 3, { duration: 6500, detail, code });
