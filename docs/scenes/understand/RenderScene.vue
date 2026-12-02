<script setup>
import { computed } from 'vue';
import RenderData from './RenderData.vue';
import RenderEndpoint from './RenderEndpoint.vue';
import StagePipeline from './StagePipeline.vue';
import { within } from './sceneMath.js';
import { render } from './steps.js';

const props = defineProps({ step: Number, paused: Boolean, replayKey: Number, progress: Number });

const stages = render.map(({ label }) => [label, '']);
const tags = ['<head>', '<link rel="stylesheet" href="orders.css">', '<script defer src="orders.js"><\/script>'];
const files = [
  { type: 'CSS', name: 'orders.css', color: '#c3ddb3', bend: -120, start: 0, end: .57 },
  { type: 'JS', name: 'orders.js', color: '#f4d396', bend: 0, start: 0, end: .96 },
  { type: 'SVG', name: 'order-route.svg', color: '#c9d8f0', bend: 120, start: .14, end: .77 },
];

const parser = computed(() => {
  const current = Math.min(2, Math.floor(props.progress * 3));
  const time = within(props.progress, current / 3, (current + 1) / 3);
  const reading = time < .6;
  const lines = tags.map((tag, index) => {
    const active = index === current && reading;
    return { tag, active, index: active ? Math.floor(tag.length * time / .6) : tag.length };
  });
  return { lines, visible: reading ? current : current + 1,
    event: (reading ? ['读取 <head>', '读取 <link>', '读取 <script>']
      : ['建立 head 节点', '发现样式表 orders.css', '发现脚本 orders.js'])[current] };
});
const resources = computed(() => files.map(file => {
  const time = within(props.progress, file.start, file.end);
  const moving = props.progress >= file.start && props.progress < file.end;
  return {
    ...file, moving, received: props.progress >= file.end,
    transform: `translate(${(154 + 302 * time).toFixed(1)} ${(99 + 2 * (1 - time) * time * file.bend).toFixed(1)})`,
  };
}));
const routing = computed(() => props.progress >= .18 && props.progress < .48);
const mounting = computed(() => props.progress >= .55 && props.progress < .86);
const childCall = computed(() => {
  const time = routing.value ? within(props.progress, .18, .48) : within(props.progress, .55, .86);
  const lift = Math.max(1 - time * 7, (time - .86) * 7, 0);
  return { transform: `translateY(${(-10 * lift).toFixed(1)}px)`, opacity: 1 - .7 * lift };
});

const caption = computed(() => {
  const time = props.progress;
  switch (props.step) {
    case 0:
      return parser.value.event;
    case 1:
      return `浏览器已收到 ${resources.value.filter(file => file.received).length} / 3 个文件`;
    case 2:
      if (time < .18) return '入口开始执行';
      if (routing.value) return '查找订单页路由';
      if (time < .55) return '路由返回 OrdersPage';
      if (time < .77) return '挂载到 #app';
      return time < .94 ? '表格骨架已挂载' : '入口执行完毕';
    case 3:
      if (time < .28) return '权限和字典同时请求';
      if (time < .51) return '已获准查询华东订单';
      if (time < .57) return '字典已返回';
      if (time < .73) return '按华东范围查询';
      if (time < .79) return '接口返回状态码 T';
      return time < .94 ? '按 T 查到对应文案' : '字典将 T 译为运输中';
    case 4:
      if (time < .30) return '计算行高与颜色';
      if (time < .57) return '布局确定三列的位置';
      return time < .94 ? '绘制文字与状态标签' : '订单行已呈现';
  }
});

function inkStyle(index) {
  const ink = within(props.progress, .57 + .12 * index, .70 + .12 * index);
  return { opacity: ink.toFixed(2), visibility: ink ? 'visible' : 'hidden' };
}
</script>

<template>
  <div class="stack">
    <StagePipeline :stages="stages" :step="step" />
    <figure class="rt-figure">
      <figcaption><b>{{ render[step].sceneTitle }}</b><span>{{ caption }}</span></figcaption>
      <div class="rt-canvas">
        <div v-if="step === 0" class="rt-parser">
          <section class="rt-editor">
            <h3>orders.html</h3>
            <div v-for="({ tag, active, index }, row) in parser.lines" :key="tag" class="rt-line" :class="{ 'rt-reading': active }">
              <small>{{ row + 1 }}</small>
              <code><span>{{ tag.slice(0, index) }}</span><mark>{{ tag.charAt(index) }}</mark><span>{{ tag.slice(index + 1) }}</span></code>
            </div>
          </section>
          <section class="rt-dom">
            <h3>DOM 树</h3>
            <ul><li><code>html</code>
              <ul><li :hidden="parser.visible < 1" data-node><code>head</code>
                <ul>
                  <li :hidden="parser.visible < 2" data-node><code>link</code><small>orders.css</small></li>
                  <li :hidden="parser.visible < 3" data-node><code>script</code><small>orders.js</small></li>
                </ul>
              </li></ul>
            </li></ul>
          </section>
        </div>
        <template v-else-if="step === 1">
          <svg class="rt-network" viewBox="0 0 610 198" role="img" aria-label="三个文件从静态资源服务器并行传到浏览器">
            <g class="rt-routes">
              <path v-for="file in files" :key="file.name" :d="`M154 99 Q305 ${99 + file.bend} 456 99`" />
            </g>
            <RenderEndpoint />
            <RenderEndpoint browser />
            <g v-for="file in resources" :key="file.name" class="rt-file"
              :transform="file.transform" :style="{ visibility: file.moving ? 'visible' : 'hidden' }">
              <path :fill="file.color" d="M-17-16H9l8 8v24h-34Z" />
              <path d="M9-16v8h8" fill="none" />
              <text y="7">{{ file.type }}</text>
            </g>
          </svg>
          <div class="rt-received" aria-label="资源接收状态">
            <span v-for="file in resources" :key="file.name" :style="{ '--file-color': file.color }" :class="{ 'rt-arrived': file.received }">
              <i></i><code>{{ file.name }}</code><small>{{ file.received ? '已收到' : file.moving ? '传输中' : '待请求' }}</small>
            </span>
          </div>
        </template>
        <div v-else-if="step === 2" class="rt-boot">
          <section class="rt-machine">
            <h3>主线程 · 调用栈</h3>
            <div class="rt-stack">
              <code class="rt-call rt-child-call" :hidden="!routing && !mounting" :style="childCall">{{ routing ? 'matchRoute("/orders")' : 'mount(OrdersPage)' }}</code>
              <code class="rt-call rt-base-call" :hidden="progress >= .94">startApp()</code>
              <span class="rt-idle" :hidden="progress < .94">调用栈已清空</span>
            </div>
          </section>
          <section class="rt-shell">
            <div class="rt-url">/orders</div>
            <div class="rt-viewport">
              <span class="rt-mount" :hidden="progress >= .77">#app</span>
              <div class="rt-mounted" :hidden="progress < .77">
                <h3>订单列表</h3><div class="rt-empty-table"><i></i><i></i></div><small>等待订单数据</small>
              </div>
            </div>
          </section>
        </div>
        <RenderData v-else-if="step === 3" :progress="progress" />
        <div v-else class="rt-paint">
          <div class="rt-rule" :class="{ 'rt-computed': progress >= .12 }">
            <code>.order-row</code><span>高度 <b>48px</b></span><span>状态颜色 <i></i></span>
          </div>
          <div class="rt-board" :class="{ 'rt-boxes': progress >= .30, 'rt-painted': progress >= .94 }">
            <code class="rt-fragment">&lt;tr class="order-row"&gt; … &lt;/tr&gt;</code>
            <div class="rt-measure"><span>48 px</span></div>
            <div class="rt-columns"><span>订单号</span><span>运输线路</span><span>状态</span></div>
            <div class="rt-painted-row">
              <div><b :style="inkStyle(0)">OD001</b></div>
              <div><b :style="inkStyle(1)">南京 → 上海</b></div>
              <div><b class="rt-painted-status" :style="inkStyle(2)">运输中</b></div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  </div>
</template>
