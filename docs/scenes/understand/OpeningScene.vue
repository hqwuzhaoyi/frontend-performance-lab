<script setup>
import OrderPreview from './OrderPreview.vue';
import StagePipeline from './StagePipeline.vue';

defineProps({ step: Number, paused: Boolean, replayKey: Number, progress: Number });
defineEmits(['jump']);

const stages = [
  ['导航', 'URL'],
  ['初始化', 'HTML / JS'],
  ['取数', 'API'],
  ['就绪', '订单表格'],
];
const previews = [0, 1, 2, 4];
const animationEnds = [850, 600, 595, 560];
</script>

<template>
  <OrderPreview :stage="previews[step]" :progress="progress" :duration="animationEnds[step]" :type-url="step === 0" entrance />
  <StagePipeline :stages="stages" :step="step" />
  <div v-if="step === 0" class="actions">
    <button type="button" class="action" id="enter" @click="$emit('jump', 1)">按下 Enter · 开始追踪 →</button>
  </div>
</template>
