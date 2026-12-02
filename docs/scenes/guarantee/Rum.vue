<script setup>
import { computed, ref, watch } from 'vue';
import Bars from './Bars.vue';
import { colors, seconds } from './graphics.js';
import { easeOut, playbackProps, useSceneTime } from './motion.js';
import { rumSteps } from './steps.js';

const props = defineProps(playbackProps);
const emit = defineEmits(['material']);
emit('material', { detail: '虚构 RUM 分组数据。P75 是组内分位数，不可直接平均为全局 P75。', code: '' });
const versions = ['V1.0 基线', 'V1.1 新版'];
const devices = ['普通笔记本', '高性能桌面'];
const groups = [[2300, 1250], [3100, 1450]];
const version = ref(0);
const device = ref(0);
const startValues = ref([0, 0, 0]);
const { elapsed, replayExperiment } = useSceneTime(props, rumSteps[0].duration);
const percentiles = (p75) => [Math.round(p75 * .63), p75, Math.round(p75 * 1.48)];
const p75 = computed(() => groups[version.value][device.value]);
const baseline = computed(() => groups[0][device.value]);
const sample = computed(() => (device.value === 0 ? 1420 : 920).toLocaleString('en-US'));
const rows = computed(() => {
  const [low, reference, high] = percentiles(p75.value);
  return [
    { id: 'p50', label: 'P50', value: low, color: colors.blue, from: startValues.value[0] },
    {
      id: 'p75',
      label: 'P75 · 同设备 V1.0 基线 ' + seconds(baseline.value),
      value: reference,
      color: reference > 2500 ? colors.amber : colors.green,
      limit: baseline.value,
      from: startValues.value[1],
    },
    { id: 'p95', label: 'P95', value: high, color: colors.purple, from: startValues.value[2] },
  ];
});

watch(() => props.step, (step) => {
  version.value = step > 0 ? 1 : 0;
  device.value = step === 2 ? 1 : 0;
  startValues.value = percentiles([0, groups[0][0], groups[1][0]][step]);
}, { immediate: true });

function changeFilter(filter, value) {
  if (filter.value === value) return;
  const fraction = easeOut(elapsed.value / rumSteps[0].duration);
  startValues.value = rows.value.map((row) => row.from + (row.value - row.from) * fraction);
  filter.value = value;
  replayExperiment();
}
const selectVersion = (index) => changeFilter(version, index);
const selectDevice = (index) => changeFilter(device, index);
</script>

<template>
  <div class="stack">
    <div class="switch" role="group" aria-label="版本">
      <button
        v-for="(label, index) in versions"
        :key="label"
        type="button"
        :class="{ active: version === index }"
        :aria-pressed="version === index"
        @click="selectVersion(index)"
      >{{ label }}</button>
    </div>
    <div class="switch" role="group" aria-label="设备">
      <button
        v-for="(label, index) in devices"
        :key="label"
        type="button"
        :class="{ active: device === index }"
        :aria-pressed="device === index"
        @click="selectDevice(index)"
      >{{ label }}</button>
    </div>
    <div class="stats">
      <div class="stat" :class="p75 > 2500 ? 'bad' : 'good'">
        <span>业务就绪 P75</span><b>{{ seconds(p75) }}</b>
      </div>
      <div class="stat"><span>样本量</span><b>{{ sample }}</b></div>
    </div>
    <Bars :rows="rows" :maximum="5000" :ratio="elapsed / rumSteps[0].duration" />
    <div class="tiles">
      <div class="tile"><b>版本</b><span>V1.{{ version }} · orders</span></div>
      <div class="tile"><b>设备</b><span>{{ devices[device] }}</span></div>
    </div>
  </div>
</template>
