<script setup>
import { computed } from 'vue';
import orderRoute from './order-route.svg';
import { clamp } from './visual.js';

const props = defineProps({
  stage: { type: Number, required: true },
  elapsed: { type: Number, default: 0 },
});

const outlineProgress = computed(() => clamp(props.elapsed / 850));
const outlineStyle = computed(() => {
  const remaining = 1 - outlineProgress.value;
  return {
    top: `calc(-1em * 1.35 * ${remaining} - 9px * ${remaining})`,
    width: `calc(${outlineProgress.value * 100}% + ${remaining * 4}em)`,
    height: `calc(${outlineProgress.value * 100}% + ${remaining * 1.35}em)`,
  };
});
</script>

<template>
  <div class="browser">
    <div class="browser-top">
      <i></i><i></i><i></i><span class="address">🔒 orders.example.com/orders</span>
    </div>
    <div class="measure-order" :data-step="stage">
      <h3 class="measure-title" :style="stage === 2 ? { opacity: 0.2 + 0.8 * clamp(elapsed / 500) } : undefined">
        订单列表
        <template v-if="stage === 2">
          <span class="measure-outline" aria-hidden="true"></span>
          <span class="measure-candidate">LCP 候选 · 标题</span>
        </template>
      </h3>
      <div class="measure-map">
        <img
          v-if="stage >= 3"
          :src="orderRoute"
          width="840"
          height="236"
          alt="OD001 南京至上海运输路线主图"
          :style="stage === 3 ? { opacity: 0.1 + 0.9 * clamp(elapsed / 500) } : undefined"
        >
        <template v-if="stage === 3">
          <span class="measure-outline" aria-hidden="true" :style="outlineStyle"></span>
          <span class="measure-candidate" :style="{ opacity: clamp((outlineProgress - 0.65) / 0.35) }">
            LCP 候选 · 主图
          </span>
        </template>
      </div>
      <div
        class="measure-order-row"
        :style="stage === 4 ? {
          opacity: 0.35 + 0.65 * clamp(elapsed / 500),
          transform: `translateY(${6 * (1 - clamp(elapsed / 500))}px)`,
        } : undefined"
      >
        <span>{{ stage === 4 ? 'OD001　南京 → 上海　运输中' : '订单数据准备中' }}</span>
        <span class="measure-query">{{ stage === 4 ? '查询可用' : '查询待就绪' }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.measure-order { font-size: clamp(15px, 1.4vw, 22px); }
</style>
