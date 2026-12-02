<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import OrderScreen from '../order-case/OrderScreen.vue'
import { visit, responseAt, indexCompleteAt, progressClickAt, slicedCallbackAt, slicedEndAt,
  batchCount, completedBatches, visibleBatches, orders, atTime, seconds } from '../order-case/visit.js'

const props = defineProps({ step: Number, progress: { type: Number, default: 1 }, paused: Boolean, replayKey: Number })
const split = computed(() => props.step === 2)
const range = computed(() => props.step === 0 ? [visit.dictionary, visit.rowsMounted] :
  [responseAt, split.value ? slicedEndAt + 50 : indexCompleteAt + 100])
const time = computed(() => atTime(range.value, props.progress))
const received = computed(() => time.value >= responseAt)
const batches = computed(() => completedBatches(time.value, split.value))
const workEnds = computed(() => split.value ? slicedEndAt : indexCompleteAt)
const callbackAt = computed(() => split.value ? slicedCallbackAt : indexCompleteAt)
const clickArrived = computed(() => time.value >= progressClickAt)
const handled = computed(() => time.value >= callbackAt.value)
const paintedBatches = computed(() => visibleBatches(time.value, split.value))
const loading = computed(() => !received.value ? '正在取订单…' :
  time.value < indexCompleteAt ? '数据已到，正在整理表格…' : '正在更新表格…')
const initialLog = '在本机比较相同的 600 ms 计算量。'
const taskProgress = ref(0)
const log = ref(initialLog)
const running = ref(false)
let activeRun
const pingLog = ref('')
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function burn(ms) {
  const start = performance.now()
  let work = 0
  while (performance.now() - start < ms) {
    work += Math.sqrt(work + 1) % 97
  }
  return work
}

function cancelRun() {
  activeRun?.abort()
  activeRun = null
}
watch(() => props.step, () => {
  cancelRun()
  running.value = false
  taskProgress.value = 0
  log.value = initialLog
  pingLog.value = ''
})
onBeforeUnmount(cancelRun)

async function run(split) {
  if (running.value) return
  const run = new AbortController()
  activeRun = run
  running.value = true
  taskProgress.value = 0
  pingLog.value = ''
  log.value = '正在执行…'

  await new Promise((resolve) => requestAnimationFrame(resolve))
  await delay(20)
  if (run.signal.aborted) return

  const name = split ? 'split-task' : 'long-task'
  const start = performance.mark(name + ':start')
  if (split) {
    for (let chunk = 0; chunk < 20; chunk++) {
      if (run.signal.aborted) return
      burn(30)
      taskProgress.value = chunk + 1
      await delay(0)
    }
  } else {
    burn(600)
    taskProgress.value = 20
  }
  if (run.signal.aborted) return

  const end = performance.mark(name + ':end')
  const { duration } = performance.measure(name, { start: start.startTime, end: end.startTime })
  log.value = `${name}: ${duration.toFixed(1)} ms · 请在 Performance 面板检查任务与渲染机会`
  running.value = false
  activeRun = null
}

function ping(event) {
  pingLog.value = '本次按下到处理约 ' + Math.max(0, performance.now() - event.timeStamp).toFixed(1) + ' ms'
}
</script>

<template>
  <div class="order-case loading-case">
    <header class="oc-top"><b>{{ ['响应里有订单，屏幕上有了吗？','主线程忙时，点击先排队','相同的计算量，分批让出线程'][step] }}</b><output>导航后 {{ seconds(time) }}</output></header>
    <div v-if="step === 0" class="oc-columns">
      <section class="oc-box payload">
        <h3>订单接口响应</h3><code>GET /api/orders</code>
        <b>{{ received ? '200 OK · 300 ms' : '等待响应…' }}</b>
        <code v-if="received">{ id: 'OD001', status: 'T' }</code>
      </section>
      <OrderScreen :rows="time >= visit.rowsMounted ? orders : []" :loading-text="loading" :can-query="false" />
    </div>
    <div v-else class="oc-columns">
      <section class="oc-box cpu-desk">
        <h3>主线程 · 整理订单索引</h3><small>2.05 s 已收到 OD001</small>
        <div class="batch-grid" aria-hidden="true"><i v-for="n in batchCount" :key="n" :class="{ done: n <= batches, active: n === batches + 1 }"></i></div>
        <strong>已算 {{ batches }} / {{ batchCount }} 批</strong>
        <small>{{ time >= workEnds ? '计算完成' : split ? '每批计算 30 ms，批间让出线程' : '这 20 批在同一个同步任务中执行' }}</small>
      </section>
      <section class="oc-screen input-screen" aria-label="用户能看到的加载进度">
        <header><strong>订单列表</strong><code>Loading</code></header>
        <div class="progress-display"><b>{{ paintedBatches }} / 20</b><span>屏幕上已显示的批数</span></div>
        <span class="sim-control">查看进度<i v-if="clickArrived && !handled" aria-hidden="true">↖</i></span>
      </section>
    </div>
    <p class="oc-callout" v-if="step === 0">2.05 s 数据已到。整理、布局完成后，2.80 s 才出现订单行。</p>
    <div class="oc-callout" v-else>
      <strong>{{ !clickArrived ? '输入队列 · 等待点击' : !handled ? '输入队列 · 点击已到，等待主线程' : '输入队列 · 回调已执行' }}</strong>
      <div>2.20 s 点击 → {{ seconds(callbackAt) }} 开始处理 · 排队 {{ callbackAt - progressClickAt }} ms</div>
    </div>
    <details v-if="step > 0" class="oc-optional">
      <summary>本机实验 · 实际占用主线程</summary>
      <p>任选一种计算，然后按「测试响应」。耗时取自本机。</p>
      <div class="actions">
        <button type="button" :disabled="running" @click="run(false)">同步 Long Task</button>
        <button type="button" :disabled="running" @click="run(true)">拆分为短任务</button>
        <button type="button" @pointerdown="ping" @click="event => { if (event.detail === 0) ping(event) }">测试响应</button>
      </div>
      <progress :value="taskProgress" max="20" aria-label="本机计算进度"></progress>
      <div class="lablog" role="status">{{ log }} {{ pingLog }}</div>
    </details>
  </div>
</template>
<style scoped>
.payload,.cpu-desk { display:grid; gap:5px; align-content:start }
.payload code { overflow-wrap:anywhere; font-size:12px }.payload > b { color:var(--oc-accent) }
.batch-grid { display:grid; grid-template-columns:repeat(10,1fr); gap:3px; margin:4px 0 }
.batch-grid i { height:13px; border:1px solid var(--line); border-radius:2px; background:var(--soft) }
.batch-grid .done { background:var(--oc-accent) }.batch-grid .active { background:#d3a15c }
.progress-display { display:flex; align-items:baseline; flex-wrap:wrap; gap:6px; padding:8px 0 }
.progress-display b { font-size:clamp(18px,2vw,28px) }.progress-display span { font-size:11px; color:var(--muted) }
.sim-control { position:relative; display:inline-block; border:1px solid var(--line); padding:2px 7px; border-radius:4px; background:var(--soft); font-size:12px }
.sim-control i { position:absolute; right:-7px; bottom:-6px; color:var(--oc-accent); font:bold 20px/1 sans-serif; text-shadow:1px 1px var(--card) }
.oc-callout div { font-size:12px; font-weight:500 }
@media(max-width:680px){.payload,.cpu-desk{gap:2px}.batch-grid{gap:2px}.batch-grid i{height:8px}.payload code,.sim-control,.oc-callout div{font-size:10px}.progress-display{gap:2px;padding:3px 0}}
</style>
