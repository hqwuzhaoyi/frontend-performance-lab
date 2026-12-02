<script setup>
import { computed, nextTick, onScopeDispose, ref, watch } from 'vue'
import OrderScreen from '../order-case/OrderScreen.vue'
import { atTime, orders, responseAt, scope, seconds, visit } from '../order-case/visit.js'

const props = defineProps({ step: Number, progress: { type: Number, default: 1 }, paused: Boolean, replayKey: Number })
const emit = defineEmits(['seek'])
const segments = [[visit.start, visit.permission], [responseAt, 2820], [2760, 3050]]
const time = computed(() => atTime(segments[props.step], props.progress))
const findOrder = (rows, id) => rows.filter(row => row.id === id)
const local = ref(null)
const running = ref(false)
const result = ref(null)
const localDuration = ref(null)
const state = computed(() => local.value ?? {
  scope: time.value >= visit.permission ? scope : null,
  rows: time.value >= visit.rowsMounted ? orders : [],
  committed: time.value >= visit.rowsMounted,
  query: time.value >= visit.handlerBound ? findOrder : null,
})
// The enabled control and the end mark have the same business predicate.
const ready = computed(() => Boolean(state.value.scope && state.value.committed && state.value.query))
const gates = computed(() => [
  ['权限确认', state.value.scope ? '华东 · EAST' : '等待权限', !!state.value.scope],
  ['首屏已提交', state.value.committed ? '订单行已显示' : '等待表格', state.value.committed],
  ['查询已绑定', state.value.query ? '可执行筛选' : '等待处理器', !!state.value.query],
])
function query() {
  if (ready.value) result.value = state.value.query(state.value.rows, 'OD001')
}
watch(ready, value => { if (!value) result.value = null })
const demoQuery = computed(() => !local.value && props.step === 2 && ready.value && time.value >= 2950)
watch(demoQuery, value => { if (value) query() }, { immediate: true })

let runId = 0
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
function reset() {
  runId++
  local.value = null
  running.value = false
  localDuration.value = null
  result.value = null
}
watch([() => props.step, () => props.replayKey], reset, { flush: 'sync' })
watch(() => props.paused, paused => { if (!paused && local.value) reset() })
onScopeDispose(() => { runId++ })

async function measure() {
  reset()
  const id = runId
  running.value = true
  local.value = { scope: null, rows: [], committed: false, query: null }
  emit('seek', props.progress)
  performance.clearMarks('orders:start')
  performance.clearMarks('orders:ready')
  performance.clearMeasures('orders:business-ready')
  performance.mark('orders:start')
  // Requests are simulated. The rows, handler and enabled button below are real.
  await delay(230)
  if (id !== runId) return
  local.value.scope = scope
  await delay(170)
  if (id !== runId) return
  local.value.rows = orders
  await nextTick()
  if (id !== runId) return
  local.value.committed = true
  await delay(150)
  if (id !== runId) return
  local.value.query = findOrder
  await nextTick()
  if (id !== runId || !ready.value) return
  performance.mark('orders:ready')
  localDuration.value = performance.measure('orders:business-ready', 'orders:start', 'orders:ready').duration
  running.value = false
}
</script>

<template>
  <div class="order-case ready-case">
    <header class="oc-top"><b>{{ ['为这次进入订单页计时','行已经出现，查询能用了吗？','能否查出 OD001？'][step] }}</b>
      <output>{{ local ? '本机实验' : '导航后 ' + seconds(time) }}</output></header>
    <div class="oc-columns">
      <OrderScreen :rows="result ?? state.rows" :loading-text="state.scope ? '等待首屏订单行…' : '确认查询权限…'"
        :can-query="ready" :queried="result !== null" @query="query" />
      <section class="oc-box readiness"><h3>查单需要的条件</h3>
        <div v-for="[label, detail, ok] in gates" :key="label" class="ready-gate" :class="{ met: ok }">
          <b><i>{{ ok ? '✓' : '○' }}</i> {{ label }}</b><small>{{ detail }}</small>
        </div>
      </section>
    </div>
    <div class="stamp-line"><code>orders:start</code><span>→</span><code :class="{ reached: ready }">orders:ready</code>
      <b>{{ ready ? (local ? (localDuration === null ? '记录中…' : localDuration.toFixed(1) + ' ms · 实测') : '2.85 s · 案例') : '尚未就绪' }}</b>
    </div>
    <details v-if="step === 2" class="oc-optional">
      <summary>在本机验证 User Timing</summary>
      <p>此实验模拟请求，用当前表格和查询按钮验证就绪条件。结果是本机经过的时间。</p>
      <button id="markrun" type="button" :disabled="running" @click="measure">{{ running ? '准备订单中…' : '运行打点实验' }}</button>
      <button v-if="local" type="button" @click="reset">返回案例</button>
      <span id="marklog" role="status">{{ localDuration === null ? '' : 'orders:business-ready = ' + localDuration.toFixed(1) + ' ms' }}</span>
    </details>
  </div>
</template>
<style scoped>
.ready-gate { display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:2px 5px; padding:6px 0; border-top:1px solid var(--line) }
.ready-gate i { font-style:normal }.ready-gate.met b { color:var(--oc-accent) }
.stamp-line { display:flex; align-items:center; flex-wrap:wrap; gap:6px 10px; padding:7px 10px; background:var(--card); border:1px dashed var(--line); border-radius:5px }
.stamp-line code { font:600 12px var(--mono) }.stamp-line code:nth-of-type(2) { color:var(--muted) }
.stamp-line code.reached { background:var(--oc-tint); color:var(--oc-accent) }.stamp-line b { margin-left:auto }
@media(max-width:680px){.ready-gate{padding:2px 0}.stamp-line{gap:3px;padding:4px;font-size:11px}.stamp-line code{font-size:10px}.readiness h3{margin-bottom:2px}}
</style>
