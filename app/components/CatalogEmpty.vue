<script setup lang="ts">
defineEmits<{ reset: [] }>()
</script>

<template>
  <div class="state-panel">
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6M7.5 10h5" />
    </svg>
    <h3>محصولی پیدا نشد</h3>
    <p>عبارت جست‌وجو یا فیلترهای انتخابی را تغییر دهید.</p>
    <button type="button" class="btn btn-primary" @click="$emit('reset')">پاک کردن فیلترها</button>
  </div>
</template>
