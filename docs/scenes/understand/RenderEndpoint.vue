<script setup>
defineProps({ browser: Boolean });
</script>

<template>
  <g :transform="browser ? 'translate(509 106)' : 'translate(101 106)'" stroke="#367c60">
    <path d="M-49 0l49 -27 49 27-49 27Z" fill="#c3e7ce" />
    <path d="M-49 0v10l49 27v-10Z" fill="#8dbda4" />
    <path d="M49 0v10l-49 27v-10Z" fill="#619a80" />
    <template v-if="browser">
      <rect x="-30" y="-53" width="60" height="39" rx="3" fill="#f8fbf7" />
      <rect x="-26" y="-49" width="52" height="6" rx="5" fill="#8dbda4" stroke="none" />
      <rect x="-26" y="-40" width="18" height="20" rx="5" fill="#c3e7ce" stroke="none" />
      <path d="M-4 -38h24m-24 6h19m-19 6h22M0 -14v7m-12 0h24" stroke-width="2" fill="none" stroke-linecap="round" />
    </template>
    <g v-else>
      <g v-for="y in [-17, -31]" :key="y" :transform="`translate(0 ${y})`">
        <path d="M-30 0l30 -17 30 17-30 17Z" fill="#c3e7ce" />
        <path d="M-30 0v8l30 17v-8Z" fill="#8dbda4" />
        <path d="M30 0v8l-30 17v-8Z" fill="#619a80" />
      </g>
    </g>
    <circle cx="38" cy="-35" r="5" fill="#66a48a" stroke="none" />
    <g text-anchor="middle" font-family="sans-serif" stroke="none">
      <text x="0" y="54" fill="var(--ink)" font-size="13" font-weight="650">{{ browser ? '浏览器' : 'CDN' }}</text>
      <text x="0" y="69" fill="var(--muted)" font-size="10">{{ browser ? '订单页' : '静态资源' }}</text>
    </g>
  </g>
</template>
