<script setup>
import { computed, ref, watch } from 'vue';
import { colors } from './graphics.js';
import { playbackProps, reveal, useSceneTime } from './motion.js';
import { chunkSteps } from './steps.js';

const props = defineProps(playbackProps);
const emit = defineEmits(['material']);
emit('material', { detail: '模拟旧会话发起路由懒加载请求。线上还需处理缓存、API 兼容和异常恢复。', code: '' });
const deployed = ref(false);
const keep = ref(false);
const { elapsed, replayExperiment } = useSceneTime(props, chunkSteps[0].duration);
const ok = computed(() => !deployed.value || keep.value);
const color = computed(() => ok.value ? colors.green : colors.red);
const response = computed(() => ok.value ? '200 OK' : '404 ChunkLoadError');
const resources = computed(() => {
  if (!deployed.value) return 'V1 资源';
  return keep.value ? 'V1 + V2 资源' : '仅 V2 资源';
});
const packetX = computed(() => 185 + 230 * (1 - Math.abs(1 - elapsed.value / 1650)));

watch(() => props.step, (step) => {
  deployed.value = step > 0;
  keep.value = step === 2;
}, { immediate: true });

function toggleDeployment() {
  deployed.value = !deployed.value;
  replayExperiment();
}

function toggleRetention() {
  keep.value = !keep.value;
  replayExperiment();
}
</script>

<template>
  <div class="stack">
    <div class="grid-bg">
      <svg class="diagram" viewBox="0 0 600 205" role="img" :aria-label="'旧版会话请求 preview.a12.js，CDN 返回 ' + response">
        <g v-for="({ x, title, caption }) in [
          { x: 130, title: 'Browser', caption: '旧版 V1 会话' },
          { x: 470, title: 'CDN', caption: '资源版本仓库' },
        ]" :key="title" :transform="`translate(${x} 100)`" stroke="#367c60">
          <path d="M-49 0l49 -27 49 27-49 27Z" fill="#c3e7ce" />
          <path d="M-49 0v10l49 27v-10Z" fill="#8dbda4" />
          <path d="M49 0v10l-49 27v-10Z" fill="#619a80" />
          <g v-if="title === 'Browser'">
            <rect x="-30" y="-53" width="60" height="39" rx="3" fill="#f8fbf7" />
            <rect x="-26" y="-49" width="52" height="6" rx="5" fill="#8dbda4" stroke="none" />
            <rect x="-26" y="-40" width="18" height="20" rx="5" fill="#c3e7ce" stroke="none" />
            <path d="M-4 -38h24m-24 6h19m-19 6h22M0 -14v7m-12 0h24" fill="none" stroke-width="2" stroke-linecap="round" />
          </g>
          <template v-else>
            <g v-for="offset in [-17, -31]" :key="offset" :transform="`translate(0 ${offset})`">
              <path d="M-30 0l30 -17 30 17-30 17Z" fill="#c3e7ce" />
              <path d="M-30 0v8l30 17v-8Z" fill="#8dbda4" />
              <path d="M30 0v8l-30 17v-8Z" fill="#619a80" />
            </g>
          </template>
          <circle cx="38" cy="-35" r="5" :fill="colors.green" stroke="none" />
          <text y="54" fill="var(--ink)" font-size="13" font-weight="650">{{ title }}</text>
          <text y="69" font-size="10" fill="var(--muted)">{{ caption }}</text>
        </g>
        <path d="M185 100H415" fill="none" :stroke="color" stroke-dasharray="5 4" />
        <circle class="packet" :cx="packetX" cy="100" r="5" :fill="color" />
        <text x="300" y="82" font-size="12" fill="var(--muted)">GET preview.a12.js</text>
        <g class="chunk-response" :style="reveal(elapsed, 280)">
          <text x="300" y="185" font-size="17" font-weight="650" :fill="color">{{ response }}</text>
        </g>
      </svg>
    </div>
    <div class="tiles">
      <div class="tile"><b>浏览器会话</b><span>V1 · 未刷新</span></div>
      <div class="tile" :style="reveal(elapsed)"><b>CDN</b><span>{{ resources }}</span></div>
    </div>
    <div role="status">
      <span class="signal" :class="ok ? 'good' : 'bad'">{{ ok ? '资源可用' : '模拟加载失败' }}</span>
    </div>
    <div class="actions">
      <button type="button" class="action" @click="toggleDeployment">{{ deployed ? '重置为 V1' : '发布 V2' }}</button>
      <button type="button" class="action" @click="toggleRetention">{{ keep ? '不保留旧资源' : '保留旧资源' }}</button>
    </div>
  </div>
</template>

<style scoped>
text {
  text-anchor: middle;
  font-family: sans-serif;
  stroke: none;
}
</style>
