import { sceneSteps } from '../sceneSteps.js';

export const opening = sceneSteps('opening', 4, { duration: 1800 });

export const journey = sceneSteps('lifecycle', [
  {
    duration: 1800,
    tip: '浏览器先检查已有缓存和连接。',
    node: '浏览器',
    nodeDetail: 'orders.example.com',
    status: '开始导航',
  },
  {
    duration: 3300,
    tip: 'DNS 结果按 TTL 缓存，再次访问可能直接使用已有地址。',
    node: 'DNS',
    nodeDetail: '解析器',
    status: '→ 203.0.113.7',
  },
  {
    duration: 3300,
    tip: '连接复用可以省去握手。此处演示新建连接。',
    node: 'TLS',
    nodeDetail: '安全连接',
    status: '握手完成',
  },
  {
    duration: 1800,
    tip: '文档和订单 API 可以走不同的服务链路。',
    node: 'CDN',
    nodeDetail: '文档服务器',
    status: 'GET /orders',
  },
  {
    duration: 1800,
    tip: '浏览器可以边接收边解析，并提前发现样式和脚本。',
    node: 'HTML',
    nodeDetail: '文档响应',
    status: '200 OK',
  },
  {
    duration: 3300,
    tip: '数据返回后仍需更新表格，才能达到业务就绪。',
    node: 'API',
    nodeDetail: '业务网关',
    status: 'GET /api/orders',
  },
]);

const renderDetail = '演示放慢并循环当前步骤。实际加载、解析和绘制可能重叠。';

export const render = sceneSteps('render', [
  {
    sceneTitle: '从源码生成 DOM', duration: 6600,
  },
  {
    sceneTitle: '静态资源传输', duration: 6600,
  },
  {
    sceneTitle: '订单应用启动', duration: 7200,
  },
  {
    sceneTitle: '取得订单并翻译状态', duration: 8400,
  },
  {
    sceneTitle: '从样式到订单行', duration: 7200,
  },
], { detail: renderDetail });

const orderDetail = '教学模拟记录 · 所有订单、耗时均为虚构。';

export const order = sceneSteps('order', 4, { duration: 3600, detail: orderDetail });
