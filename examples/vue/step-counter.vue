<script setup>
import { ref } from 'vue';

const props = defineProps({
  start: { type: String, default: '0' },
  label: { type: String, default: 'Прибавить' },
});
const count = ref(Number.parseInt(props.start, 10) || 0);
</script>

<template>
  <button type="button" class="button button--primary" @click="count++">
    {{ label }}
    <span aria-live="polite">{{ count }}</span>
  </button>
</template>
