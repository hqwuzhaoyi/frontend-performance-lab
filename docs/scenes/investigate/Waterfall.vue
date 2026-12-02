<script setup>
import { computed, ref, watch } from 'vue'
import { visit, scope, responseAt, parallelResponseAt, atTime, seconds } from '../order-case/visit.js'
import '../order-case/order-cases.css'

const props = defineProps({ step: Number, progress: Number, paused: Boolean, replayKey: Number })
const emit = defineEmits(['material', 'seek', 'duration'])
const ranges = [[visit.prerequisites, responseAt], [visit.prerequisites, 1600], [visit.prerequisites, responseAt]]
const fullRange = ref(false)
const range = computed(() => fullRange.value ? [0, responseAt] : ranges[props.step])
const time = computed(() => atTime(range.value, props.progress))
const permitted = computed(() => time.value >= visit.permission)
const translated = computed(() => time.value >= visit.dictionary)
const strategies = [
  { name: '先等字典', start: visit.dictionary, end: responseAt },
  { name: '权限返回即发', start: visit.permission, end: parallelResponseAt },
]
function stateOf(plan) {
  if (time.value < plan.start) return '尚未发出'
  if (time.value < plan.end) return '请求在途'
  return '200 · OD001'
}
function axis(time) {
  return (time - visit.prerequisites) / (responseAt - visit.prerequisites) * 100 + '%'
}
function seek(event) {
  const selected = Number(event.target.value)
  if (selected < range.value[0] || selected > range.value[1]) {
    fullRange.value = true
    emit('duration', 7600)
  }
  emit('seek', (selected - range.value[0]) / (range.value[1] - range.value[0]))
}
const codeLines = ['scope = await permission', 'await dictionary', 'getOrders(scope)']
const activeLine = computed(() => !permitted.value ? 0 : !translated.value ? 1 : 2)
watch(() => props.step, step => {
  fullRange.value = false
  emit('material', {
    detail: '三课共用原始访问。此对照只改变发起依赖；250 ms 是订单响应提前量，页面就绪还要检查后续工作。',
    code: step === 2
      ? 'const scope = await permission;\nconst [orders, labels] = await Promise.all([getOrders(scope), dictionary]);'
      : 'const scope = await permission;\nconst labels = await dictionary;\nconst orders = await getOrders(scope);',
  })
}, { immediate: true })
</script>

<template>
  <div class="order-case request-case">
    <header class="oc-top"><b>{{ ['订单请求何时离开浏览器？', '停在发请求的前一行', '只移除等待字典的依赖'][step] }}</b><output>导航后 {{ seconds(time) }}</output></header>
    <div v-if="step < 2" class="oc-columns">
      <section class="oc-box">
        <h3>{{ step === 0 ? '浏览器收到的前置信息' : '订单页的执行顺序' }}</h3>
        <dl v-if="step === 0" class="dependency-list">
          <div><dt>查询权限</dt><dd>{{ permitted ? '华东 · EAST' : '正在核验…' }}</dd></div>
          <div><dt>状态字典</dt><dd>{{ translated ? 'T → 运输中' : '正在取字典…' }}</dd></div>
        </dl>
        <ol v-else class="await-lines"><li v-for="(line, index) in codeLines" :key="line" :class="{ current: index === activeLine }"><code>{{ line }}</code></li></ol>
      </section>
      <section class="oc-box outgoing">
        <h3>订单 API</h3><code>GET /api/orders</code>
        <div>请求参数 <b>{{ permitted ? 'region=' + scope : '等待权限' }}</b></div>
        <strong>{{ stateOf(strategies[0]) }}</strong>
        <small>{{ time >= responseAt ? '返回 OD001，状态码 T' : permitted && !translated ? '参数已齐，代码仍在等字典' : '接口往返耗时 300 ms' }}</small>
      </section>
    </div>
    <section v-else class="oc-compare">
      <h3>同一时间轴 · 两种发起方式</h3>
      <div v-for="plan in strategies" :key="plan.name" class="comparison-row">
        <b>{{ plan.name }}</b>
        <div class="plan-range">
          <div class="plan-flight" :style="{left: axis(plan.start), width: visit.apiDuration / (responseAt - visit.prerequisites) * 100 + '%'}">
            <b>300 ms</b><i :style="{transform:'scaleX(' + Math.max(0, Math.min(1, (time - plan.start) / visit.apiDuration)) + ')'}"></i>
          </div>
          <i class="compare-head" :style="{left: axis(Math.max(visit.prerequisites,time))}"></i>
        </div>
        <span>{{ stateOf(plan) }}</span>
        <small>{{ seconds(plan.start) }} 发出 → {{ seconds(plan.end) }} 返回</small>
      </div>
    </section>
    <p class="oc-callout">{{ step === 2 ? '接口仍用 300 ms。只改发起时刻，响应就提前了 250 ms。' : step === 1 ? '权限决定查哪些单。字典只在把 T 显示为“运输中”时用到。' : '原方案从 1.75 s 才开始计算这次订单请求的耗时。' }}</p>
    <input class="case-scrub" type="range" min="0" :max="responseAt" step="10" :value="time" :aria-valuetext="seconds(time)" aria-label="回看订单请求时刻" @input="seek">
  </div>
</template>
<style scoped>
.dependency-list div { display:flex; justify-content:space-between; gap:4px; padding:7px 0; border-bottom:1px solid var(--line) }
.dependency-list dd { margin:0; font-weight:bold; color:var(--oc-accent) }
.outgoing { display:grid; gap:3px; align-content:start; border-top:3px solid var(--oc-accent) }
.outgoing > strong { font-size:clamp(16px,1.7vw,25px) }.outgoing code,.outgoing > div { font-size:12px }
.await-lines { list-style:none; padding:0; margin:0; font-size:12px }
.await-lines li { padding:4px 5px; border-left:3px solid transparent }
.await-lines .current { background:var(--oc-wait); border-color:var(--amber,#bc8542); font-weight:700 }
.comparison-row { display:grid; grid-template-columns:7em minmax(0,1fr) 7em; gap:2px 8px; align-items:center; margin-top:10px }
.comparison-row small { grid-column:2/-1 }.plan-range { height:22px; position:relative; background:var(--soft) }
.plan-flight,.compare-head { position:absolute; top:0; bottom:0 }
.plan-flight { border:1px solid var(--oc-accent); border-radius:4px; overflow:hidden }
.plan-flight b { position:absolute; inset:0; z-index:1; text-align:center; font:600 11px/20px var(--mono) }
.plan-flight i { display:block; height:100%; background:var(--oc-tint); transform-origin:left }
.compare-head { border-left:2px solid var(--ink) }.case-scrub { width:100%; accent-color:var(--oc-accent) }
@media(max-width:680px){.comparison-row{grid-template-columns:6em minmax(0,1fr) 6em;gap:1px 4px;font-size:11px;margin-top:5px}.dependency-list div{padding:3px 0}.await-lines,.outgoing code,.outgoing>div{font-size:10px}.await-lines li{padding:2px}.plan-range{height:15px}.plan-flight b{font-size:9px;line-height:13px}}
</style>
