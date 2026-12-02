<script setup>
import { computed, ref, watch } from 'vue';
import OrderPreview from './OrderPreview.vue';
import { within } from './sceneMath.js';

const props = defineProps({ step: Number, paused: Boolean, replayKey: Number, progress: Number });
const emit = defineEmits(['duration', 'seek']);

const tasks = [
  ['Document', 0, 220, '#7b98b9'],
  ['JS Bundle', 230, 750, '#d3a15c'],
  ['CSS', 230, 420, '#a392c1'],
  ['JS 执行', 750, 1150, '#d3a15c'],
  ['权限接口', 1150, 1500, '#66a48a'],
  ['字典接口', 1150, 1750, '#66a48a'],
  ['订单列表 API', 1750, 2050, '#66a48a'],
  ['表格渲染', 2050, 2850, '#a392c1'],
];
const timelineDuration = 3000;
const segments = [[0, 750], [750, 1750], [1750, 2050], [2050, 2850]];
const fullTimeline = ref(false);
const range = computed(() => fullTimeline.value ? [0, timelineDuration] : segments[props.step]);
const time = computed(() => {
  const [start, end] = range.value;
  return Math.round(start + (end - start) * props.progress);
});
const preview = computed(() => time.value < 220 ? 0 : time.value < 1150 ? 1 : time.value < 2850 ? 2 : 4);
const status = computed(() => {
  const active = tasks.filter(([, start, end]) => time.value >= start && time.value < end).map(([label]) => label);
  if (active.length) return '进行中 · ' + active.join('、');
  return time.value >= 2850 ? '2.85 s · 表格渲染完成，可以操作订单' : '等待下一项资源';
});

watch(() => props.step, () => { fullTimeline.value = false; });
function percent(milliseconds) {
  return `${milliseconds / timelineDuration * 100}%`;
}
function seek(event) {
  const selected = Number(event.target.value);
  const [start, end] = range.value;
  if (selected < start || selected > end) {
    fullTimeline.value = true;
    emit('duration', timelineDuration * 3);
  }
  emit('seek', within(selected, ...range.value));
}
</script>

<template>
  <div class="business-preview"><OrderPreview :stage="preview" /></div>
  <div class="stats">
    <div class="stat good"><span>订单 API</span><b>300 ms</b></div>
    <div class="stat bad"><span>业务就绪</span><b>2.85 s</b></div>
  </div>
  <div class="stack">
    <section class="wf-chart" aria-label="模拟请求瀑布图">
      <div class="wf-axis"><span>0</span><span>0.75</span><span>1.5</span><span>2.25</span><span>3 s</span></div>
      <div class="wf-rows">
        <div v-for="[label, start, end, color] in tasks" :key="label" class="wf-row">
          <b>{{ label }}</b>
          <div class="wf-lane">
            <span class="wf-span" :style="{ left: percent(start), width: percent(end - start), '--fill': color }">
              <i :style="{ transform: `scaleX(${within(time, start, end)})` }"></i>
            </span>
          </div>
          <small>{{ end - start }} ms</small>
        </div>
        <div class="wf-overlay"><i class="wf-head" :style="{ left: percent(time) }"></i></div>
      </div>
    </section>
    <div class="wf-controls">
      <input type="range" min="0" :max="timelineDuration" step="10" aria-label="模拟时间"
        :value="time" :aria-valuetext="`${time.toLocaleString('en-US')} ms`" @input="seek">
      <output>{{ (time / 1000).toFixed(2) }} s</output>
    </div>
    <p class="wf-status">{{ status }}</p>
  </div>
</template>
