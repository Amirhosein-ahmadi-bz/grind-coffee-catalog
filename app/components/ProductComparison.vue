<script setup lang="ts">
import { price, type Product } from '~/utils/catalog.mjs'

const props = defineProps<{ product: Product; alternative: Product }>()
const items = computed(() => [props.product, props.alternative])
const keys = computed(() => Array.from(new Set(items.value.flatMap(p => Object.keys(p.specs)))))
const difference = computed(() => Math.abs(props.product.price - props.alternative.price))
</script>

<template>
  <section class="section-space comparison" aria-labelledby="compare-heading">
    <div class="section-heading">
      <h2 id="compare-heading" class="mb-0">مقایسه با محصول هم‌دسته</h2>
      <p v-if="difference">اختلاف قیمت {{ price(difference) }}</p>
    </div>
    <table aria-labelledby="compare-heading">
      <thead>
        <tr>
          <th scope="col">مشخصات</th>
          <th v-for="item in items" :key="item.id" scope="col">
            <img :src="'/images/' + item.slug + '.webp'" :srcset="imageSrcset(item.slug, 'product')"
                 sizes="(max-width: 575px) 76px, 112px" width="112" height="112" loading="lazy" alt="">
            <bdi v-if="item.id === product.id">{{ item.name }}</bdi>
            <NuxtLink v-else :to="'/product/' + item.slug"><bdi>{{ item.name }}</bdi> ←</NuxtLink>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="key in keys" :key="key">
          <th scope="row">{{ key }}</th>
          <td v-for="item in items" :key="item.id"><bdi>{{ item.specs[key] || '—' }}</bdi></td>
        </tr>
        <tr>
          <th scope="row">قیمت</th>
          <td v-for="item in items" :key="item.id">{{ price(item.price) }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped lang="scss">
.section-heading { flex-wrap: wrap; }
table { table-layout: fixed; width: 100%; text-align: center; }
td, th { padding: 12px 6px; border-bottom: 1px solid var(--line); }
th:first-child { text-align: start; width: 23%; color: var(--muted); font-weight: 500; }
thead th { vertical-align: bottom; }
img { margin: 0 auto 8px; }
a { display: inline-flex; align-items: center; gap: 4px; min-height: 44px; text-decoration: underline; text-underline-offset: 5px; }
thead bdi { display: inline-flex; min-height: 44px; align-items: center; }
tbody tr:last-child { background: var(--soft); color: var(--green); font-weight: 750; }
@media (max-width: 575px) {
  table { font-size: .8125rem; }
  img { width: 76px; }
  th, td { padding-inline: 3px; }
}
</style>
