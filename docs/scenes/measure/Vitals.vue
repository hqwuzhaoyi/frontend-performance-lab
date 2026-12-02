<script setup>
import { computed } from 'vue';
import OrderPaint from './OrderPaint.vue';
import { steps } from './vitals.js';
import { clamp, colors } from './visual.js';

const props = defineProps({
  step: { type: Number, default: 0 },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 0 },
});

const metrics = [
  ['LCP', '≤ 2.5 s', '加载性能'],
  ['INP', '≤ 200 ms', '交互响应'],
  ['CLS', '≤ 0.1', '布局稳定性'],
];

const interaction = [
  { label: '输入延迟', x: 15, width: 235, color: colors.amber },
  { label: '处理耗时', x: 251, width: 135, color: colors.green },
  { label: '呈现延迟', x: 387, width: 180, color: colors.purple },
];

const elapsed = computed(() => steps[props.step].duration * props.progress);
const layoutProgress = computed(() => clamp(elapsed.value / 500));
</script>

<template>
  <div class="stack measure-vitals">
    <div class="metric-grid">
      <div v-for="([name, limit, description], index) in metrics" :key="name" class="metric" :class="{ 'measure-active': index === step }">
        <b>{{ name }}</b><em>{{ limit }}</em><span>{{ description }}</span>
      </div>
    </div>
    <template v-if="step === 0 || step === 3">
      <OrderPaint :stage="step === 0 ? 3 : 4" :elapsed="elapsed" />
    </template>
    <template v-else-if="step === 1">
      <svg class="diagram" viewBox="0 0 600 110" role="img" aria-label="一次交互从输入到下一帧的三个阶段">
        <g v-for="phase in interaction" :key="phase.label">
          <rect :x="phase.x" y="30" :width="phase.width" height="34" rx="5" :fill="phase.color" />
          <text :x="phase.x + phase.width / 2" y="51" text-anchor="middle" font-size="13" fill="#fff">{{ phase.label }}</text>
        </g>
        <text x="15" y="90" font-size="12" fill="var(--ink)">输入</text>
        <text x="567" y="90" text-anchor="end" font-size="12" fill="var(--ink)">下一帧</text>
        <circle
          class="measure-feedback"
          cx="567" cy="22" r="5" fill="var(--green)"
          :style="{ transform: `translateX(${-552 * (1 - progress)}px)` }"
        />
      </svg>
    </template>
    <template v-else>
      <svg class="diagram" viewBox="0 0 600 180" role="img" aria-label="上方内容变高后推开下方绿色区块">
        <rect x="15" y="10" width="270" height="150" rx="5" fill="var(--soft)" stroke="var(--line)" />
        <rect x="315" y="10" width="270" height="150" rx="5" fill="var(--soft)" stroke="var(--line)" />
        <rect x="30" y="30" width="240" height="40" rx="5" :fill="colors.gray" />
        <rect x="30" y="80" width="240" height="35" rx="5" :fill="colors.green" />
        <rect
          class="measure-grown" x="330" y="30" width="240" height="76" rx="5" :fill="colors.amber"
          :style="{ transform: `scaleY(${0.53 + 0.47 * layoutProgress})` }"
        />
        <rect
          class="measure-shifted" x="330" y="115" width="240" height="35" rx="5" :fill="colors.green"
          :style="{ transform: `translateY(${-35 * (1 - layoutProgress)}px)` }"
        />
        <text x="150" y="175" text-anchor="middle" font-size="11" fill="var(--ink)">原布局</text>
        <text x="450" y="175" text-anchor="middle" font-size="11" fill="var(--ink)">意外布局偏移</text>
      </svg>
    </template>
    <div class="detail">{{ steps[step].detail }}</div>
  </div>
</template>

<style scoped>
.measure-vitals .diagram { min-height: 0; font-family: sans-serif; }
</style>
