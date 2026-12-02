<script setup>
import { easeOut } from './motion.js';

defineProps({
  rows: { type: Array, required: true },
  maximum: { type: Number, required: true },
  unit: { type: String, default: ' ms' },
  ratio: { type: Number, required: true },
  limitRatio: { type: Number, default: 1 },
});
</script>

<template>
  <div class="stack">
    <div v-for="row in rows" :key="row.id" class="chart-row">
      <div>
        <span>{{ row.label }}</span>
        <b>{{ row.value }}{{ unit }}</b>
      </div>
      <div class="bar">
        <div :style="{
          width: Math.min(100, 100 * (row.from + (row.value - row.from) * easeOut(ratio)) / maximum) + '%',
          background: row.color,
        }"></div>
        <i
          v-if="row.limit != null"
          class="chart-limit"
          :style="{ left: 100 * row.limit / maximum + '%', scale: `1 ${easeOut(limitRatio)}` }"
          :title="row.limitTitle"
          aria-hidden="true"
        ></i>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bar {
  position: relative;
}

.bar > div {
  transition: none;
}

.chart-limit {
  position: absolute;
  inset-block: 0;
  border-left: 2px dashed var(--ink);
  margin-left: -2px;
  pointer-events: none;
}
</style>
