<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { closingSteps } from './steps.js';
import { easeOut, playbackProps, useSceneTime } from './motion.js';

const props = defineProps(playbackProps);
const emit = defineEmits(['material', 'restart']);
const tiles = [
  '接口快 ≠ 页面快',
  '开始得晚 ≠ 执行慢',
  '单次优化 ≠ 持续保障',
  '功能通过 ≠ 安全上线',
];
const pipeline = ref(null);
const nodes = ref([]);
const offsets = ref({ x: 0, y: 0 });
const previous = ref(Math.max(0, props.step - 1));
watch(() => props.step, (step) => {
  emit('material', { detail: closingSteps[step].concept, code: '' });
}, { immediate: true });

const duration = closingSteps[0].duration;
const { elapsed } = useSceneTime(props, duration);
let observer;

function measure() {
  const from = nodes.value[previous.value];
  const to = nodes.value[props.step];
  if (!from || !to) return;
  offsets.value = {
    x: from.offsetLeft - to.offsetLeft + (from.offsetWidth - to.offsetWidth) / 2,
    y: from.offsetTop - to.offsetTop + from.offsetHeight - to.offsetHeight,
  };
}

const markerTransform = computed(() => {
  const remaining = 1 - easeOut(elapsed.value / duration);
  const { x, y } = offsets.value;
  return `translate(${x * remaining}px, ${y * remaining}px) scaleX(${1 - .65 * remaining})`;
});

watch(() => props.step, (_, oldStep) => {
  previous.value = oldStep;
  measure();
}, { flush: 'post' });

onMounted(() => {
  measure();
  observer = new ResizeObserver(measure);
  observer.observe(pipeline.value);
});
onUnmounted(() => observer?.disconnect());
</script>

<template>
  <div class="stack">
    <ol ref="pipeline" class="pipeline">
      <li
        v-for="(stage, index) in closingSteps"
        :key="index"
        :ref="(node) => nodes[index] = node"
        :class="{ current: index === step, complete: index < step }"
        :aria-current="index === step ? 'step' : undefined"
      >
        <b>{{ stage.label }}</b>
        <span>{{ stage.diagramLabel }}</span>
        <i
          v-if="index === step"
          class="loop-marker"
          :style="{ transform: markerTransform }"
          aria-hidden="true"
        ></i>
      </li>
    </ol>
    <div class="tiles">
      <div v-for="(tile, index) in tiles" :key="tile" class="tile">
        <b>0{{ index + 1 }}</b><span>{{ tile }}</span>
      </div>
    </div>
    <div class="actions">
      <button type="button" class="action" @click="emit('restart')">重新开始课程</button>
    </div>
  </div>
</template>

<style scoped>
.pipeline,
.pipeline li {
  position: relative;
}

.loop-marker {
  position: absolute;
  width: 24px;
  height: 3px;
  left: calc(50% - 12px);
  bottom: 2px;
  background: var(--green);
  border-radius: 3px;
  pointer-events: none;
}
</style>
