<script setup>
import { computed, ref, watch } from 'vue';
import OrderPaint from './OrderPaint.vue';
import { steps } from './milestones.js';
import { clamp, colors, formatMs } from './visual.js';

const props = defineProps({
  step: { type: Number, default: 0 },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 0 },
});

const origin = ref(Math.max(0, props.step - 1));
const active = computed(() => steps[props.step]);
const elapsed = computed(() => active.value.duration * props.progress);
const xPositions = steps.map(({ time }) => 25 + (time / steps.at(-1).time) * 550);
const cursorOffset = computed(() =>
  (xPositions[origin.value] - xPositions[props.step]) * (1 - clamp(elapsed.value / 500)),
);

watch([() => props.step, () => props.replayKey], ([step], [previousStep]) => {
  origin.value = step === previousStep ? Math.max(0, step - 1) : previousStep;
});
</script>

<template>
  <div class="stack measure-milestones">
    <svg class="diagram" viewBox="0 0 600 90" role="img" aria-label="从导航到业务就绪的示意时间轴">
      <path d="M25 48H575" stroke="var(--line)" stroke-width="3" stroke-linecap="round" />
      <path :d="'M25 48H' + xPositions[step]" :stroke="colors.green" stroke-width="3" stroke-linecap="round" />
      <g v-for="(point, index) in steps" :key="point.time">
        <circle
          :class="{ 'measure-cursor': index === step }"
          :cx="xPositions[index]"
          cy="48"
          :r="index === step ? 7 : 4"
          :fill="index <= step ? colors.green : colors.gray"
          :style="index === step ? { transform: `translateX(${cursorOffset}px)`, opacity: 0.25 + 0.75 * clamp(elapsed / 500) } : undefined"
        />
        <text
          :x="xPositions[index]"
          :y="index % 2 ? 79 : 25"
          :text-anchor="index === 0 ? 'start' : index === steps.length - 1 ? 'end' : 'middle'"
          :fill="index === step ? 'var(--green)' : 'var(--muted)'"
          :font-weight="index === step ? 650 : 400"
          font-family="sans-serif"
          font-size="10"
        >{{ point.label }}</text>
      </g>
    </svg>
    <OrderPaint :stage="step" :elapsed="elapsed" />
    <div class="stats">
      <div class="stat"><span>{{ active.label }}</span><b>{{ formatMs(active.time) }}</b></div>
      <div class="stat"><span>里程碑</span><b>{{ step + 1 }} / {{ steps.length }}</b></div>
    </div>
    <div class="detail">{{ active.detail }}</div>
  </div>
</template>

<style scoped>
.measure-milestones .diagram { min-height: 0; }
</style>
