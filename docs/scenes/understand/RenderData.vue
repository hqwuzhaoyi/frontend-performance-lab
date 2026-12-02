<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { within } from './sceneMath.js';

const props = defineProps({ progress: Number });
const area = ref(null);
const source = ref(null);
const target = ref(null);
const flight = ref(null);
let observer;

const allowed = computed(() => props.progress >= .28);
const haveDict = computed(() => props.progress >= .51);
const querying = computed(() => props.progress >= .57);
const received = computed(() => props.progress >= .73);
const lookup = computed(() => props.progress >= .79);
const translated = computed(() => props.progress >= .94);
const inFlight = computed(() => lookup.value && !translated.value);
const stamp = computed(() => within(props.progress, .28, .35));
const transform = computed(() => {
  if (!flight.value) return undefined;
  const { x, y, dx, dy } = flight.value;
  const t = within(props.progress, .79, .94);
  return `translate(${x + dx * t}px, ${y + dy * t - 12 * Math.sin(Math.PI * t)}px)`;
});

function measureFlight() {
  if (!inFlight.value || !area.value) return;
  const box = area.value.getBoundingClientRect();
  const from = source.value.getBoundingClientRect();
  const to = target.value.getBoundingClientRect();
  const scale = box.width ? area.value.offsetWidth / box.width : 1;
  flight.value = {
    x: (from.left - box.left) * scale,
    y: (from.top - box.top) * scale,
    dx: (to.left - from.left) * scale,
    dy: (to.top - from.top) * scale,
  };
}

watch(inFlight, active => {
  if (active) measureFlight();
  else flight.value = null;
}, { flush: 'post' });

onMounted(() => {
  measureFlight();
  if (typeof ResizeObserver === 'undefined') return;
  observer = new ResizeObserver(measureFlight);
  observer.observe(area.value);
});
onUnmounted(() => observer?.disconnect());
</script>

<template>
  <div ref="area" class="rt-data">
    <div class="rt-inputs">
      <section class="rt-permit">
        <h3>查询权限</h3><strong class="rt-region">{{ allowed ? '华东 · EAST' : '核验范围…' }}</strong>
        <i class="rt-seal" :hidden="!allowed" :style="{ transform: `rotate(-10deg) scale(${(1.45 - .45 * stamp).toFixed(2)})`, opacity: .3 + .7 * stamp }">获准</i>
      </section>
      <section class="rt-dictionary">
        <h3>运输状态字典</h3>
        <dl :hidden="!haveDict" :class="{ 'rt-dict-hit': lookup }">
          <dt>T</dt><dd><span ref="source">运输中</span></dd><dt>D</dt><dd>已完成</dd>
        </dl>
        <small class="rt-dict-wait" :hidden="haveDict">取字典中…</small>
      </section>
    </div>
    <article class="rt-ticket">
      <header>运输订单 <b class="rt-order-id">{{ received ? 'OD001' : '' }}</b></header>
      <code class="rt-request" :hidden="!querying">GET /api/orders?<b>region=EAST</b></code>
      <div class="rt-manifest" :hidden="!received">
        <strong>南京 <i>→</i> 上海</strong>
        <div class="rt-status-code">状态码 <code>T</code><span class="rt-translation" :style="{ visibility: translated ? 'visible' : 'hidden' }"> → <b ref="target">运输中</b></span></div>
      </div>
      <span class="rt-ticket-wait" :hidden="received">{{ querying ? '业务接口查询中…' : '订单请求尚未发出' }}</span>
    </article>
    <b class="rt-lookup-word" aria-hidden="true" :hidden="!inFlight || !flight" :style="{ transform }">运输中</b>
  </div>
</template>
