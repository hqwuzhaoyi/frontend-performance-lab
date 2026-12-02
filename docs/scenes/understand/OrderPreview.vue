<script setup>
import { addressClip, within } from './sceneMath.js';

const props = defineProps({
  stage: { type: Number, required: true },
  progress: { type: Number, default: 1 },
  duration: { type: Number, default: 1800 },
  typeUrl: Boolean,
  entrance: Boolean,
});

const orders = [
  ['OD001', '南京—上海', '运输中'],
  ['OD002', '杭州—苏州', '已完成'],
  ['OD003', '上海—合肥', '待发货'],
  ['OD004', '南京—北京', '运输中'],
  ['OD005', '武汉—长沙', '已完成'],
];

function eased(start, end) {
  const fraction = within(props.progress * props.duration, start, end);
  return 1 - (1 - fraction) ** 2;
}

function skeletonStyle(index) {
  const width = `${100 - (index % 3) * 9}%`;
  const amount = props.entrance ? 95 * (1 - eased(index * 45, 370 + index * 45)) : 0;
  return { width, clipPath: `inset(0 ${amount}% 0 0)` };
}

function rowStyle(index) {
  if (!props.entrance) return {};
  const visible = eased(index * 55, 340 + index * 55);
  return { opacity: .18 + .82 * visible, transform: `translateY(${5 * (1 - visible)}px)` };
}
</script>

<template>
  <div class="browser">
    <div class="browser-top">
      <i></i><i></i><i></i>
      <span class="address">
        <span v-if="typeUrl" :style="{ display: 'inline-block', clipPath: addressClip(progress, duration) }">🔒 orders.example.com/orders</span>
        <template v-else>🔒 orders.example.com/orders</template>
      </span>
    </div>
    <div v-if="stage === 0" class="center">
      <div><span class="spinner"></span><p>正在访问订单管理系统…</p></div>
    </div>
    <div v-else-if="stage === 1" class="center">
      <div><strong :style="{ opacity: entrance ? .2 + .8 * eased(0, 600) : 1 }">运输管理平台</strong><p>应用正在初始化…</p></div>
    </div>
    <div v-else class="browser-body">
      <div class="mini-side">工作台<b>订单管理</b>运单管理<br>车辆管理<br>数据统计</div>
      <div class="mini-content">
        <h3>订单列表</h3>
        <div class="searchline">
          <span class="fake-input">订单编号</span><span class="fake-input">运输状态 ▾</span><span class="fake-btn">查询</span>
        </div>
        <template v-if="stage < 4">
          <span v-for="index in 6" :key="index" class="skeleton" :style="skeletonStyle(index - 1)"></span>
        </template>
        <template v-else>
          <table class="mini-table">
            <thead><tr><th>订单号</th><th>运输线路</th><th>状态</th><th>回单</th></tr></thead>
            <tbody>
              <tr v-for="([id, route, status], index) in orders" :key="id" :style="rowStyle(index)">
                <td>{{ id }}</td><td>{{ route }}</td><td>{{ status }}</td><td style="color:var(--green)">PDF ↗</td>
              </tr>
            </tbody>
          </table>
          <div class="caption" style="text-align:right;margin-top:7px">共 1280 条 · ‹ 1 2 3 ›</div>
        </template>
      </div>
    </div>
  </div>
</template>
