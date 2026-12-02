<script setup>
import { computed } from 'vue';
import { seconds } from './graphics.js';
import { playbackProps, reveal, useSceneTime } from './motion.js';
import { releaseSteps } from './steps.js';

const props = defineProps(playbackProps);
const emit = defineEmits(['material']);
emit('material', { detail: '所有阈值与数据均为教学模拟。真实灰度还要控制观察窗口、分组可比性和回滚条件。', code: '' });
const data = [
  { p75: 2200, errorRate: 0.2, sample: 1200, success: 99.7 },
  { p75: 3400, errorRate: 1.8, sample: 1300, success: 96.3 },
  { p75: 2100, errorRate: 0.1, sample: 16, success: 100 },
];
const thresholds = { p75: 2640, errorRate: 0.5, sample: 200, success: 99 };
const { elapsed, replayExperiment } = useSceneTime(props, releaseSteps[0].duration);
const adequateSample = computed(() => data[props.step].sample >= thresholds.sample);
const metrics = computed(() => {
  const { p75, errorRate, sample, success } = data[props.step];
  return [
    {
      title: 'Business Ready P75',
      value: seconds(p75),
      pass: p75 <= thresholds.p75,
      threshold: '门槛 ≤ ' + seconds(thresholds.p75),
    },
    {
      title: 'JS 异常率',
      value: errorRate + '%',
      pass: errorRate <= thresholds.errorRate,
      threshold: '门槛 ≤ ' + thresholds.errorRate + '%',
    },
    {
      title: '有效样本',
      value: sample,
      pass: adequateSample.value,
      threshold: '至少 ' + thresholds.sample + ' 例',
      sample: true,
    },
    {
      title: '业务成功率',
      value: success + '%',
      pass: success >= thresholds.success,
      threshold: '门槛 ≥ ' + thresholds.success + '%',
    },
  ];
});
const pass = computed(() => metrics.value.every((metric) => metric.pass));
const decision = computed(() => {
  if (!adequateSample.value) {
    return { state: '继续观察', message: 'HOLD · 样本不足，继续观察' };
  }
  if (pass.value) {
    return { state: '允许', message: 'PASS · 可以按计划扩大灰度' };
  }
  return { state: '暂停', message: 'STOP · 暂停 / 排查 / 视情况回滚' };
});
</script>

<template>
  <div class="stack">
    <ol class="pipeline">
      <li class="complete"><b>基线</b><span>V1</span></li>
      <li :class="pass ? 'complete' : 'current'"><b>灰度</b><span>5%</span></li>
      <li :class="{ current: pass }"><b>全量</b><span>{{ decision.state }}</span></li>
    </ol>
    <div class="stats">
      <div
        v-for="metric in metrics"
        :key="metric.title"
        class="stat"
        :class="metric.pass ? 'good' : 'bad'"
        :style="metric.sample || adequateSample ? reveal(elapsed, metric.sample ? 0 : 230) : undefined"
      >
        <span>{{ metric.title }}</span>
        <b>{{ metric.value }}</b>
        <small class="gate-limit">{{ metric.threshold }}</small>
      </div>
    </div>
    <div class="actions">
      <button type="button" class="action" @click="replayExperiment">执行灰度决策</button>
    </div>
    <div role="status">
      <span class="signal" :class="pass ? 'good' : 'bad'" :style="reveal(elapsed, adequateSample ? 540 : 300)">
        {{ decision.message }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.gate-limit {
  display: block;
  margin-top: 3px;
  color: var(--muted);
  font-size: 11px;
}
</style>
