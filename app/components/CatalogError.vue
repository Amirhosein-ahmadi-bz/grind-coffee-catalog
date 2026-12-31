<script setup lang="ts">
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="state-panel state-error">
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M10.3 4a2 2 0 0 1 3.4 0l8 14A2 2 0 0 1 20 21H4a2 2 0 0 1-1.7-3zM12 9v4m0 4v.1" />
    </svg>
    <div role="alert">
      <h3>دریافت محصولات ناموفق بود</h3>
      <p>لطفاً دوباره تلاش کنید.</p>
    </div>
    <button type="button" class="btn btn-primary" @click="$emit('retry')">تلاش مجدد</button>
  </div>
</template>
