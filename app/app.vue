<script setup lang="ts">
const location = useRouter().currentRoute
const search = useState('catalog-search', () => '')
watch([() => location.value.path, () => location.value.query.q], () => {
  search.value = typeof location.value.query.q === 'string' ? location.value.query.q : ''
}, { immediate: true })
</script>
<template>
  <a class="skip" href="#main">رفتن به محتوا</a>
  <SiteHeader />
  <main id="main" tabindex="-1"><NuxtPage :page-key="page => page.path" /></main>
  <SiteFooter />
</template>
