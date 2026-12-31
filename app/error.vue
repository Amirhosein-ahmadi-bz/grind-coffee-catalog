<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const status = props.error.statusCode ?? 500
const missing = status === 404
const title = missing ? 'صفحه پیدا نشد' : 'صفحه باز نشد'
useSeoMeta({ title: title + ' | گرایند', robots: 'noindex, follow' })
</script>

<template>
  <main class="container d-flex flex-column align-items-center justify-content-center text-center min-vh-100" dir="rtl">
    <img src="/images/responsive/v60-272.webp" width="180" height="180" alt="">
    <p class="text-secondary mt-3">گرایند / خطای {{ status.toLocaleString('fa-IR', { useGrouping: false }) }}</p>
    <h1>{{ title }}</h1>
    <p>{{ missing ? 'نشانی را بررسی کنید یا محصول را از فهرست پیدا کنید.' : 'لطفاً کمی بعد دوباره امتحان کنید.' }}</p>
    <a class="btn btn-primary mt-2" href="/#catalog">بازگشت به کاتالوگ ←</a>
  </main>
</template>
