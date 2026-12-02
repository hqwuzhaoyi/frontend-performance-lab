<script setup>
import { computed, watch } from 'vue'
import { clampProgress, colors, formatMs, formatSeconds } from './format.js'

const props = defineProps({
  step: { type: Number, required: true },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 1 },
})
const emit = defineEmits(['material'])
const labels = ['核心订单页面', '首次 PDF 预览']
const fills = [colors.green, colors.amber]
const values = [
  [3200, 200],
  [1500, 1700],
  [1500, 350],
]
const notes = [
  '低频依赖进入首屏，所有访问承担成本。',
  '仅点击用户承担等待。',
  '假设预加载在点击前成功完成；未命中仍可能等待。',
]
const times = computed(() => values[props.step])
const previous = computed(() => values[props.step - 1] ?? [0, 0])
const easing = computed(() => 1 - (1 - clampProgress(props.progress * 2)) ** 2)

function barWidth(index) {
  const start = previous.value[index]
  return (start + (times.value[index] - start) * easing.value) / 3500 * 100 + '%'
}

watch(() => props.step, (step) => emit('material', {
  detail: notes[step] + '\n模拟值。实际收益与点击时机、带宽竞争、CPU、缓存有关。',
  code: '',
}), { immediate: true })
</script>

<template>
  <div class="stack tradeoff-scene">
    <div class="stats">
      <div class="stat" :class="step ? 'good' : 'bad'"><span>业务就绪</span><b>{{ formatSeconds(times[0]) }}</b></div>
      <div class="stat" :class="step === 1 ? 'bad' : 'good'"><span>首次预览</span><b>{{ formatMs(times[1]) }}</b></div>
    </div>
    <div class="stack">
      <div v-for="(label, index) in labels" :key="label" class="chart-row">
        <div><span>{{ label }}</span><b>{{ times[index] }} ms</b></div>
        <div class="bar"><div :style="{ width: barWidth(index), background: fills[index] }"></div></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chart-row .bar > div {
  transition: none;
}
</style>
