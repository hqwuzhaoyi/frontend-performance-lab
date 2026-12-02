<script setup>
defineProps({
  stages: { type: Array, required: true },
  step: { type: Number, required: true },
});
</script>

<template>
  <ol class="pipeline">
    <li v-for="([label, detail], index) in stages" :key="label"
      :class="{ current: index === step, complete: index < step }">
      <b>{{ label }}</b><span>{{ detail }}</span>
    </li>
  </ol>
</template>
