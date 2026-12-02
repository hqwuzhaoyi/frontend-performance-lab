<script setup>
import './order-cases.css'
defineProps({
  rows: { type: Array, required: true },
  loadingText: { type: String, default: '正在加载订单…' },
  canQuery: Boolean,
  queried: Boolean,
})
defineEmits(['query'])
</script>

<template>
  <section class="oc-screen" aria-label="用户看到的订单页">
    <header><strong>订单列表</strong><code>/orders</code></header>
    <div class="oc-toolbar">
      <span>订单号 <b>OD001</b></span>
      <button type="button" :disabled="!canQuery" @click="$emit('query')">查询 OD001</button>
    </div>
    <div v-if="!rows.length" class="oc-loading"><b>Loading</b><small>{{ loadingText }}</small></div>
    <table v-else class="oc-table">
      <thead><tr><th>订单号</th><th>线路</th><th>状态</th></tr></thead>
      <tbody><tr v-for="row in rows" :key="row.id"><td>{{ row.id }}</td><td>{{ row.route }}</td><td>{{ row.status }}</td></tr></tbody>
    </table>
    <p v-if="queried" class="oc-query-result">查询结果 · {{ rows.length }} 条</p>
  </section>
</template>
