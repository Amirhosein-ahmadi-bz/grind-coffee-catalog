<script setup lang="ts">
import { categories } from '~/utils/catalog.mjs'

const emit = defineEmits<{ select: [] }>()
const location = useRouter().currentRoute
const mounted = ref(false)
onMounted(() => { mounted.value = true })

const links = [
  { to: '/#catalog', label: 'همه محصولات' },
  ...categories.map(c => ({ to: '/category/' + c.slug, label: c.name })),
  { to: '/#guide', label: 'راهنمای انتخاب' }
]
// Fragments are unavailable to SSR. Resolve them only after hydration.
const current = computed(() => location.value.path === '/'
  ? (mounted.value && location.value.hash === '#guide' ? '/#guide' : '/#catalog')
  : location.value.path)
</script>

<template>
  <nav aria-label="ناوبری اصلی">
    <NuxtLink v-for="link in links" :key="link.to" v-slot="{ href, navigate }" :to="link.to" custom>
      <a :href="href" :aria-current="current === link.to ? (link.to.includes('#') ? 'location' : 'page') : undefined"
         @click="emit('select'); navigate($event)">{{ link.label }}</a>
    </NuxtLink>
  </nav>
</template>
