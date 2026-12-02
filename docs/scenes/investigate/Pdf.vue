<script setup>
import { computed, ref, watch } from 'vue'
import { clampProgress, colors } from './format.js'

const props = defineProps({
  step: { type: Number, required: true },
  paused: Boolean,
  replayKey: Number,
  progress: { type: Number, default: 1 },
})
const emit = defineEmits(['material', 'replay'])
const eager = computed(() => props.step === 0)
const opened = ref(props.step === 2)
const loaded = computed(() => eager.value || opened.value)
const edges = computed(() => [
  { d: 'M300 42V63H150V80', active: true, color: colors.green, depth: 0 },
  { d: 'M300 42V63H450V80', active: loaded.value, color: colors.amber, depth: 0 },
  { d: 'M450 134V160', active: loaded.value, color: colors.amber, depth: 1 },
  { d: 'M450 212V238', active: opened.value, color: colors.amber, depth: 2 },
])
const code = computed(() => eager.value
  ? `import PDFPreview from './PDFPreview';
// 即使 visible 为 false，静态依赖仍可能加载
{visible && <PDFPreview />}`
  : `const PDFPreview = React.lazy(
  () => import('./PDFPreview')
);
{visible && (
  <Suspense fallback={<Loading />}>
    <PDFPreview />
  </Suspense>
)}`)
const detail = computed(() => opened.value
  ? '模拟用户点击：预览模块已加载，Worker 在初始化预览时请求；真实时机依配置而定。'
  : '教学模拟依赖图与示例体积，未引入实际 PDF.js；通过 Network 和 Bundle Analyzer 验证真实项目。')
watch(() => props.step, (step) => { opened.value = step === 2 })
watch([detail, code], ([detail, code]) => emit('material', { detail, code }), { immediate: true })

function openPreview() {
  opened.value = !opened.value
  emit('replay')
}
</script>

<template>
  <div class="stack">
    <div class="stats">
      <div class="stat" :class="eager ? 'bad' : 'good'"><span>首屏 JS（模拟）</span><b>{{ eager ? '2.5 MB' : '0.5 MB' }}</b></div>
      <div class="stat" :class="{ good: !loaded }"><span>PDF 模块</span><b>{{ loaded ? '已加载' : '未加载' }}</b></div>
    </div>
    <div class="grid-bg">
      <svg class="diagram" viewBox="0 0 600 290" role="img" aria-label="订单页与 PDF 预览的依赖关系">
        <g v-for="edge in edges" :key="edge.d" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path :d="edge.d" stroke="var(--line)" stroke-width="2"/>
          <path v-if="edge.active" :d="edge.d" pathLength="1" stroke-dasharray="1" :stroke="edge.color" stroke-width="3"
            :stroke-dashoffset="1 - clampProgress(progress * 3 - edge.depth)"/>
        </g>
        <rect x="230" y="5" width="140" height="37" rx="5" fill="var(--soft)" stroke="var(--line)"/>
        <rect x="65" y="80" width="170" height="54" rx="5" fill="var(--bright)" stroke="var(--green)"/>
        <g v-for="[y, height, active] in [[80, 54, loaded], [160, 52, loaded], [238, 40, opened]]" :key="y">
          <rect x="365" :y="y" width="170" :height="height" rx="5" :fill="active ? '#dfc296' : 'var(--soft)'"
            :stroke="active ? colors.amber : 'var(--line)'"/>
        </g>
        <g text-anchor="middle" font-family="sans-serif" fill="var(--ink)">
          <text x="300" y="28" font-size="13" font-weight="650">App Entry</text>
          <text x="150" y="102" font-size="14" font-weight="650">OrderList</text>
          <text x="150" y="119" font-size="11" fill="var(--muted)">React / Table</text>
          <text x="150" y="158" font-size="12" font-weight="650" fill="var(--green)">首屏核心业务</text>
          <text x="450" y="102" font-size="14" font-weight="650">PDFPreview</text>
          <text x="450" y="119" font-size="10" fill="var(--muted)">{{ eager ? 'static import' : 'dynamic import()' }}</text>
          <text x="450" y="182" font-size="13" font-weight="650">pdfjs-dist</text>
          <text x="450" y="199" font-size="11" fill="var(--muted)">{{ loaded ? '已进入加载链路' : '尚未请求' }}</text>
          <text x="450" y="263" font-size="12">PDF Worker</text>
        </g>
      </svg>
    </div>
    <div class="actions">
      <button class="action" type="button" @click="openPreview">{{ opened ? '重置预览' : '点击 PDF 预览' }}</button>
    </div>
  </div>
</template>
