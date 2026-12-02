<script setup>
import { computed, ref, watch } from 'vue';
import { detail, steps } from './lcp.js';
import { clamp, colors, formatMs } from './visual.js';

const props = defineProps({
  step: { type: Number, default: 0 },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 0 },
});
const emit = defineEmits(['replay']);

const phases = [
  { name: 'TTFB', color: colors.blue },
  { name: '资源加载延迟', color: colors.amber },
  { name: '资源加载时长', color: colors.green },
  { name: '元素渲染延迟', color: colors.purple },
];

const stepValues = [
  [600, 1100, 350, 750],
  [600, 1100, 150, 750],
  [600, 100, 150, 750],
  [600, 100, 150, 100],
];

const presets = [
  { id: 'lcp-compress', label: '压缩图片', index: 2, value: 150 },
  { id: 'lcp-priority', label: '提前发现图片', index: 1, value: 100 },
  { id: 'lcp-render', label: '解除渲染阻塞', index: 3, value: 100 },
];

const duration = steps[0].duration;
const sum = (times) => times.reduce((total, time) => total + time, 0);
const shares = (times) => {
  const total = sum(times);
  return times.map((time) => total ? time / total : 0);
};
const values = ref([...stepValues[props.step]]);
const origin = ref(shares(stepValues[Math.max(0, props.step - 1)]));
const total = computed(() => sum(values.value));
const largest = computed(() => Math.max(...values.value));
const bottleneck = computed(() => largest.value ? phases[values.value.indexOf(largest.value)].name : '—');
const targets = computed(() => shares(values.value));
const edited = ref(false);

const stepTime = computed(() => props.progress * duration);
const transition = computed(() => edited.value || props.step === 0 ? 1 : clamp(stepTime.value / 500));
const visible = computed(() => edited.value || props.step !== 0 ? 1 : clamp(stepTime.value / 850));
const playhead = computed(() => clamp((stepTime.value - 900) / 3300));
const emphasized = computed(() => [1, 2, 1, 3][props.step]);

function edit(next) {
  values.value = next;
  edited.value = true;
  emit('replay', true);
}

function changePhase(index, value) {
  const next = [...values.value];
  next[index] = value;
  edit(next);
}

function segmentStyle(index) {
  const target = targets.value[index];
  const width = origin.value[index] + (target - origin.value[index]) * transition.value;
  const brightness = !edited.value && index === emphasized.value ? 1.4 - 0.4 * clamp(stepTime.value / 500) : 1;
  return { width: width * 100 + '%', background: phases[index].color, filter: `brightness(${brightness})` };
}

watch(() => props.step, (step) => {
  origin.value = targets.value;
  values.value = [...stepValues[step]];
  edited.value = false;
});

watch(() => props.replayKey, () => {
  origin.value = shares(stepValues[Math.max(0, props.step - 1)]);
});
</script>

<template>
  <div class="stack measure-lcp">
    <div class="stats">
      <div class="stat" :class="total <= 2500 ? 'good' : 'bad'"><span>LCP（模拟）</span><b>{{ (total / 1000).toFixed(2) }} s</b></div>
      <div class="stat"><span>主要瓶颈</span><b>{{ bottleneck }}</b></div>
    </div>
    <div class="stack">
      <div class="bounds"><span>开始导航</span><span>主图呈现</span></div>
      <div class="bar breakdown" :style="{ clipPath: `inset(0 ${100 * (1 - visible)}% 0 0)` }">
        <div v-for="(phase, index) in phases" :key="phase.name" :style="segmentStyle(index)" :title="phase.name + ' · ' + formatMs(values[index])">
          <b>{{ targets[index] > 0.13 ? formatMs(values[index]) : '' }}</b>
        </div>
        <i v-if="total > 0" class="lcp-playhead" :style="{ left: `${playhead * 100}%` }" aria-hidden="true"></i>
      </div>
      <div class="legend">
        <span v-for="phase in phases" :key="phase.name"><i class="swatch" :style="{ background: phase.color }"></i>{{ phase.name }}</span>
      </div>
    </div>
    <div class="stack">
      <label v-for="(phase, index) in phases" :key="phase.name" class="slider-row">
        <span>{{ phase.name }}</span>
        <input type="range" min="0" max="3000" step="50" :value="values[index]" @input="changePhase(index, $event.target.valueAsNumber)">
        <b>{{ formatMs(values[index]) }}</b>
      </label>
    </div>
    <div class="actions">
      <button v-for="preset in presets" :id="preset.id" :key="preset.id" type="button" class="action" @click="changePhase(preset.index, preset.value)">{{ preset.label }}</button>
      <button id="lcp-reset" type="button" class="action" @click="edit([...stepValues[0]])">重置</button>
    </div>
    <div class="detail">{{ detail }}</div>
  </div>
</template>

<style scoped>
.lcp-playhead { transform: translateX(-1px); }
</style>
