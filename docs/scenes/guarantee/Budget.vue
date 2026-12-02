<script setup>
import { computed, ref, watch } from 'vue';
import Bars from './Bars.vue';
import { colors } from './graphics.js';
import { easeOut, playbackProps, reveal, useSceneTime } from './motion.js';
import { budgetSteps } from './steps.js';

const props = defineProps(playbackProps);
const emit = defineEmits(['material']);
const pendingMessage = '尚未执行 CI 检查。';
const modes = ['PDF 静态引入', 'PDF 按需加载'];
const limit = ref(800);
const mode = ref(0);
const startValues = ref([0, 0]);
const checked = ref(false);
const automaticCheck = ref(false);
const duration = budgetSteps[0].duration;
const { elapsed, replayExperiment } = useSceneTime(props, duration);
const resultTime = useSceneTime(props, duration);
const size = computed(() => mode.value === 1 ? 500 : 2500);
const pass = computed(() => size.value <= limit.value);
const rows = computed(() => [
  { id: 'baseline', label: '基线', value: 500, color: colors.green },
  { id: 'build', label: '新版本', value: size.value, color: pass.value ? colors.green : colors.amber },
].map((row, index) => ({
  ...row,
  limit: limit.value,
  limitTitle: '预算 ' + limit.value + ' KB',
  from: startValues.value[index],
})));

watch(() => props.step, (step) => {
  limit.value = 800;
  mode.value = step === 2 ? 1 : 0;
  startValues.value = [step === 0 ? 0 : 500, [0, 500, 2500][step]];
  checked.value = step > 0;
  automaticCheck.value = step > 0;
}, { immediate: true });

watch(checked, (hasResult) => {
  emit('material', { detail: hasResult ? '' : pendingMessage, code: '' });
}, { immediate: true });

function changeMode(index) {
  const fraction = easeOut(elapsed.value / 600);
  startValues.value = rows.value.map((row) => row.from + (row.value - row.from) * fraction);
  mode.value = index;
  checked.value = false;
  replayExperiment();
}

function changeLimit(event) {
  limit.value = Number(event.target.value);
  checked.value = false;
}

function runCheck() {
  checked.value = true;
  automaticCheck.value = false;
  resultTime.replayExperiment();
}
</script>

<template>
  <div class="stack">
    <div class="switch" role="group" aria-label="PDF 引入方式">
      <button
        v-for="(label, index) in modes"
        :key="label"
        type="button"
        :class="{ active: mode === index }"
        :aria-pressed="mode === index"
        @click="changeMode(index)"
      >{{ label }}</button>
    </div>
    <div class="stats">
      <div class="stat" :class="pass ? 'good' : 'bad'"><span>首屏 JS</span><b>{{ size }} KB</b></div>
      <div class="stat"><span>预算</span><b>{{ limit }} KB</b></div>
    </div>
    <Bars
      :rows="rows"
      :maximum="3000"
      unit=" KB"
      :ratio="elapsed / 600"
      :limit-ratio="step === 0 ? progress * duration / 600 : 1"
    />
    <div class="labbox">
      <p>预算单位：模拟未压缩首屏 JS 大小</p>
      <label class="slider-row">
        <span>最大允许体积</span>
        <input type="range" min="500" max="3000" step="100" :value="limit" @input="changeLimit">
        <b>{{ limit }} KB</b>
      </label>
    </div>
    <div class="actions">
      <button type="button" class="action" @click="runCheck">运行 CI 预算检查</button>
    </div>
    <div role="status">
      <span
        v-if="checked"
        class="signal"
        :class="pass ? 'good' : 'bad'"
        :style="reveal(resultTime.elapsed.value, automaticCheck ? 420 : 0)"
      >{{ pass ? 'PASS · 允许进入下一阶段' : 'FAIL · 阻断发布，检查新增依赖' }}</span>
      <div v-else class="budget-pending">{{ pendingMessage }}</div>
    </div>
  </div>
</template>

<style scoped>
.budget-pending {
  color: var(--muted);
  font-size: 12px;
}
</style>
