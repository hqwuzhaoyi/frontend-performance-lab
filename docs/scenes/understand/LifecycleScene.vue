<script setup>
import { computed, watch } from 'vue';
import { journey } from './steps.js';
import { addressClip } from './sceneMath.js';

const props = defineProps({ step: Number, paused: Boolean, replayKey: Number, progress: Number });
const emit = defineEmits(['reading']);

const goals = [
  '跟踪域名到 IP 地址的解析过程',
  '识别连接建立和请求等待的耗时',
  '区分文档加载与订单业务就绪',
];
const changes = [
  ['解析目标 URL'],
  ['获得服务器 IP', 'DNS 查询耗时 20 ms'],
  ['建立安全连接', '累计经过 75 ms'],
  ['服务器处理文档请求', '首字节在 165 ms 抵达'],
  ['下载文档耗时 55 ms', '文档加载累计 220 ms'],
  ['开始业务 API 请求', '等待订单数据'],
];
const names = ['DNS 查询', '连接', '请求 + 服务器', '下载', '文档总计'];
const elapsed = [20, 55, 90, 55];
const colors = ['#e9d8af', '#f0ce8d', '#c7d6b1', '#c2cfe1', '#cfbee1', '#edbf9d'];
const keys = Array.from({ length: 40 }, (_, index) => {
  const row = Math.floor(index / 10), column = index % 10;
  return {
    x: 171 + column * 4.9 + row * 4.8,
    y: 213 - column * 2.35 + row * 2.3,
  };
});
const phase = computed(() => journey[props.step]);
const figures = computed(() => {
  const durations = elapsed.map((duration, index) => index < props.step ? duration : 0);
  return [...durations.map(duration => duration ? `${duration} ms` : '—'),
    `${durations.reduce((sum, duration) => sum + duration, 0)} ms`];
});

const packetProgress = computed(() => {
  if (props.step === 3) return props.progress;
  if (props.step === 4) return 1 - props.progress;
  return 1 - Math.abs(1 - 2 * props.progress);
});

watch(() => props.step, step => {
  emit('reading', { take: journey[step].tip, goals, changes: changes[step] });
}, { immediate: true });
</script>

<template>
  <div class="journey-stats">
    <div v-for="(name, index) in names" :key="name" class="stat"><span>{{ name }}</span><b>{{ figures[index] }}</b></div>
  </div>
  <svg class="scene" viewBox="0 0 720 370" role="img" aria-label="浏览器到服务器的请求链路">
    <template v-if="step">
      <path data-packet-path d="M265 180 L442 132" fill="none" stroke="#aa8963" stroke-dasharray="4 7" />
      <circle class="packet" :cx="265 + 177 * packetProgress" :cy="180 - 48 * packetProgress" r="5"
        :fill="step === 2 ? '#dbaf4a' : step === 4 ? '#78aa80' : '#da9050'" />
    </template>
    <g stroke="#463c32" stroke-width="2.4" stroke-linejoin="round">
      <path d="M130 230q-8 4 0 10l89 44q9 4 17 0l93-47q7-4 0-9l-89-44q-8-4-16 0Z" fill="#ded1bc" />
      <path d="M130 224q-8 4 0 10l89 44q9 4 17 0l93-47q7-4 0-9l-89-44q-8-4-16 0Z" fill="#f4ebdb" />
      <path d="m160 216 67 32 56-28-64-31Z" fill="#e6dfd1" />
      <path d="m160 216 0-61q0-4 4-6l66-29q5-2 6 3v62Z" fill="#8b8175" />
      <path d="m166 207 0-52 64-28v52Z" fill="#fff7e8" />
      <path d="m172 166 50-22v9l-50 22Z" fill="#d8c9ec" />
      <path d="m173 181 31-14m-31 22 42-19m-45 48 48-22m-40 26 49-22" stroke="#c5b8a7" />
    </g>
    <rect v-for="(key, index) in keys" :key="index" :x="key.x" :y="key.y" width="4" height="2" fill="#b5a996" rx=".6" />
    <g fill="var(--ink)" font-family="sans-serif" text-anchor="middle">
      <g data-address>
        <rect x="94" y="95" width="222" height="26" fill="var(--card)" stroke="var(--ink)" rx="13" />
        <text x="205" y="113" font-size="13" font-weight="650"
          :style="{ clipPath: step === 0 ? addressClip(progress, 850) : undefined }">https://orders.example.com</text>
      </g>
      <rect x="198" y="310" width="62" height="26" fill="var(--card)" stroke="var(--ink)" rx="13" />
      <text x="229" y="328" font-size="13" font-weight="650">用户</text>
      <template v-if="step">
        <g stroke="#463c32" stroke-width="2.5" stroke-linejoin="round">
          <path d="m451 108 52-27q7-3 14 0l53 27q6 3 6 10v52q0 7-7 10l-53 27q-7 3-14 0l-51-27q-7-4-7-10v-51q0-8 7-11Z" :fill="colors[step]" />
          <path d="m447 113 62 30 64-31" fill="none" opacity=".38" />
        </g>
        <text x="510" y="127" font-size="28">{{ step === 1 ? '◎' : '◇' }}</text>
        <text x="510" y="155" font-size="18" font-weight="650">{{ phase.node }}</text>
        <text x="510" y="176" font-size="14">{{ phase.nodeDetail }}</text>
        <rect x="441" y="48" width="139" height="26" fill="var(--card)" stroke="var(--ink)" rx="13" />
        <text x="510.5" y="66" font-size="13" font-weight="650">{{ phase.status }}</text>
      </template>
    </g>
  </svg>
  <div class="scene-legend">🟠 请求　🟢 响应　🟡 握手　·　模拟耗时</div>
</template>
