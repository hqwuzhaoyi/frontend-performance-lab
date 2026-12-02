<script setup>
import { computed, ref, watch } from 'vue'
import { clampProgress, colors, formatMs } from './format.js'

const props = defineProps({
  step: { type: Number, required: true },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 1 },
})
const emit = defineEmits(['material', 'duration', 'replay'])
const phases = [
  { name: '输入延迟', max: 2000, color: colors.amber, preset: '减少输入排队' },
  { name: '事件处理', max: 1500, color: colors.green, preset: '减少处理工作' },
  { name: '呈现延迟', max: 1500, color: colors.purple, preset: '减少呈现延迟' },
]
const stepValues = [
  [550, 250, 150],
  [50, 250, 150],
  [50, 50, 150],
  [50, 50, 50],
]
const values = ref([...stepValues[props.step]])
const orders = ['OD001　南京 → 上海', 'OD002　杭州 → 苏州', 'OD003　上海 → 合肥',
  'OD004　南京 → 北京', 'OD005　武汉 → 长沙']
const gestureMs = 600
const frameMs = 1000 / 60
const slowMotion = 2.5

const waiting = computed(() => values.value[0])
const total = computed(() => values.value.reduce((sum, value) => sum + value, 0))
const bottleneck = computed(() => {
  const largest = Math.max(...values.value)
  return largest ? phases[values.value.indexOf(largest)].name : '—'
})
const nextFrame = (ms) => Math.ceil(ms / frameMs - 1e-8) * frameMs
const scrollCaption = computed(() => waiting.value
  ? '滑块先动，约 ' + formatMs(nextFrame(waiting.value)) + ' 后可补行'
  : '主线程空闲，下一帧可补行')
const duration = computed(() => Math.max(1800, total.value * slowMotion, nextFrame(Math.max(gestureMs, waiting.value)) * slowMotion))
const elapsed = computed(() => props.progress * duration.value / slowMotion)

// The compositor can advance the thumb while the main thread still owes the list
// a new set of rows. Each available frame commits the most recent scheduled row.
const rows = computed(() => {
  const commits = new Map([[0, 0]])
  for (let row = 1; row < orders.length; row++) {
    const due = gestureMs * row / (orders.length - 1)
    commits.set(nextFrame(Math.max(waiting.value, due)), row)
  }
  return Array.from(commits)
})
const displayedRow = computed(() => {
  let latest = 0
  for (const [time, row] of rows.value) {
    if (elapsed.value + 1e-8 < time) break
    latest = row
  }
  return latest
})
const processed = computed(() => waiting.value ? clampProgress(elapsed.value / waiting.value) : 1)
const thumbPosition = computed(() => 65 * clampProgress(elapsed.value / gestureMs) + '%')
const detail = '单次交互延迟模型，不是整个页面的 INP 测量。'
watch(() => props.step, (step) => {
  values.value = [...stepValues[step]]
  emit('material', { detail, code: '' })
}, { immediate: true })

function share(index) {
  return total.value ? values.value[index] / total.value : 0
}

function replayParameters() {
  emit('duration', duration.value)
  emit('replay')
}

function update(index, value) {
  values.value[index] = value
  replayParameters()
}

function reset() {
  values.value = [...stepValues[0]]
  replayParameters()
}
</script>

<template>
  <div class="stack inp-scene">
    <section class="inp-replay" aria-label="同一段索引整理对点击与滚动补行的影响">
      <div class="inp-work">
        <b>同一段订单索引整理</b><span>输入抵达时还剩 {{ formatMs(waiting) }}</span>
        <i class="inp-work-progress" aria-hidden="true" :style="{ transform: 'scaleX(' + processed + ')' }"></i>
      </div>
      <div class="inp-pair">
        <div>
          <b>点击筛选</b>
          <div class="inp-window">
            <span>已筛选 · 运输中</span>
            <span class="inp-before-filter" aria-hidden="true" :style="{ opacity: elapsed < total ? 1 : 0 }">全部订单</span>
          </div>
          <small>{{ formatMs(total) }} 后画出结果</small>
        </div>
        <div>
          <b>滚动订单 · 60 Hz</b>
          <div class="inp-window">
            <div class="inp-order-strip" :style="{ transform: 'translateY(-' + displayedRow / orders.length * 100 + '%)' }">
              <span v-for="order in orders" :key="order">{{ order }}</span>
            </div>
            <div class="inp-scroll-track"><i :style="{ top: thumbPosition }"></i></div>
          </div>
          <small>{{ scrollCaption }}</small>
        </div>
      </div>
    </section>
    <div class="stats">
      <div class="stat" :class="total <= 200 ? 'good' : 'bad'"><span>单次交互延迟</span><b>{{ formatMs(total) }}</b></div>
      <div class="stat"><span>最耗时阶段</span><b>{{ bottleneck }}</b></div>
    </div>
    <div class="stack">
      <div class="bounds"><span>用户输入</span><span>下一帧呈现</span></div>
      <div class="bar breakdown">
        <div v-for="(phase, index) in phases" :key="phase.name"
          :style="{ width: share(index) * 100 + '%', background: phase.color }"
          :title="phase.name + ' · ' + formatMs(values[index])">
          <b v-if="share(index) > 0.13">{{ formatMs(values[index]) }}</b>
        </div>
      </div>
      <div class="legend">
        <span v-for="phase in phases" :key="phase.name"><i class="swatch" :style="{ background: phase.color }"></i>{{ phase.name }}</span>
      </div>
    </div>
    <div class="stack">
      <label v-for="(phase, index) in phases" :key="phase.name" class="slider-row">
        <span>{{ phase.name }}</span>
        <input type="range" min="0" :max="phase.max" step="50" :value="values[index]"
          :aria-valuetext="formatMs(values[index])" @input="update(index, Number($event.target.value))">
        <b>{{ formatMs(values[index]) }}</b>
      </label>
    </div>
    <div class="actions">
      <button v-for="(phase, index) in phases" :key="phase.name" class="action" type="button" @click="update(index, 50)">{{ phase.preset }}</button>
      <button class="action" type="button" @click="reset">重置</button>
    </div>
  </div>
</template>

<style scoped>
.inp-replay {
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--card);
}
.inp-work, .inp-pair {
  display: flex;
  gap: 10px;
  align-items: baseline;
}
.inp-work { position: relative; justify-content: space-between; font-size: 13px }
.inp-work-progress {
  position: absolute;
  inset: auto 0 -2px;
  height: 2px;
  background: var(--amber);
  transform-origin: left;
}
.inp-work span, .inp-pair small {
  color: var(--muted);
  font-size: 11px;
}
.inp-pair { margin-top: 6px }
.inp-pair > div { flex: 1; min-width: 0 }
.inp-pair b { font-size: 11px }
.inp-window {
  position: relative;
  overflow: hidden;
  height: 2em;
  background: var(--soft);
  border-radius: 4px;
  color: var(--ink);
  font: 600 13px/2 var(--mono);
}
.inp-window > span, .inp-order-strip > span {
  display: block;
  padding-inline: 7px;
  white-space: nowrap;
}
.inp-before-filter {
  position: absolute;
  inset: 0;
  opacity: 0;
  background: var(--soft);
}
.inp-order-strip { transform: translateY(-80%) }
.inp-scroll-track {
  position: absolute;
  right: 3px;
  top: 2px;
  bottom: 2px;
  width: 4px;
  border-radius: 3px;
  background: var(--line);
}
.inp-scroll-track i {
  position: absolute;
  top: 65%;
  width: 100%;
  height: 35%;
  background: var(--green);
  border-radius: inherit;
}
@media (max-width: 680px) {
  .inp-scene { gap: 4px }
  .inp-scene .stack { gap: 2px }
  .inp-scene .stat {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    padding: 2px 5px;
  }
  .inp-scene .stat b { font-size: 13px }
  .inp-scene .breakdown { height: 20px }
  .inp-scene .bounds, .inp-scene .legend { line-height: 1.2 }
  .inp-scene .actions { gap: 3px }
  .inp-scene .action { flex: 1 0 auto; font-size: 10px; padding: 3px }
  .inp-replay { padding: 5px 8px; line-height: 1.3 }
  .inp-work { font-size: 11px }
  .inp-pair { margin-top: 2px }
  .inp-window { font-size: 12px }
}
</style>
