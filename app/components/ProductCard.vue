<script setup lang="ts">
import { categories, type Product } from '~/utils/catalog.mjs'

const props = defineProps<{ product: Product; eager?: boolean }>()
const categoryName = computed(() => categories.find(c => c.slug === props.product.category)?.name)
const titleId = useId()
const priceId = useId()
</script>

<template>
  <NuxtLink
    class="product-card"
    :to="'/product/' + product.slug"
    :aria-labelledby="titleId"
    :aria-describedby="priceId"
  >
    <div class="product-image">
      <img :src="'/images/' + product.slug + '.webp'"
           :srcset="imageSrcset(product.slug, 'product')"
           :sizes="(eager ? '(min-width: 992px) 165px, ' : '') + '(min-width: 1056px) 269px, (min-width: 1024px) calc(27.34vw - 21px), (min-width: 576px) calc(41vw - 23px), (min-width: 360px) calc(41vw - 19px), calc(82vw - 28px)'"
           alt="" width="1024" height="1024" :loading="eager ? 'eager' : 'lazy'" decoding="async">
    </div>
    <div class="product-body">
      <span class="product-category">{{ categoryName }}</span>
      <h3 :id="titleId"><bdi>{{ product.name }}</bdi></h3>
      <p v-if="product.description" class="product-summary">{{ product.description }}</p>
      <p :id="priceId" class="price">
        <bdi>{{ product.price.toLocaleString('fa-IR') }}</bdi> <span>تومان</span>
      </p>
      <span class="detail-link">
        مشاهده جزئیات
        <svg width="20" height="16" viewBox="0 0 22 18" fill="none" stroke="currentColor"
             stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 9H2m7-7L2 9l7 7"/>
        </svg>
      </span>
    </div>
  </NuxtLink>
</template>
