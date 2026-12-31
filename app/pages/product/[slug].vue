<script setup lang="ts">
import raw from '~/data/products.json'
import { categories, eventPayload, type Product } from '~/utils/catalog.mjs'

const route = useRoute()
const products: Product[] = raw
const match = products.find(item => item.slug === route.params.slug)
if (!match) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found' })
}

const product = match
const category = categories.find(item => item.slug === product.category)!
const related = products.filter(item => item.category === product.category && item.id !== product.id)
const path = '/product/' + product.slug
usePageSeo(product.name + ' | گرایند', product.description, path, [
  { name: category.name, path: '/category/' + category.slug },
  { name: product.name, path }
])

function track(event: 'view_item' | 'generate_lead') {
  if (!import.meta.client) return
  const client = window as Window & { dataLayer?: Record<string, unknown>[] }
  client.dataLayer ??= []
  client.dataLayer.push(eventPayload(event, product))
}

onMounted(() => track('view_item'))
const { state, locked, submit } = useProductInquiry(
  () => route.query.demo === 'inquiry-error',
  () => track('generate_lead')
)
const labels = {
  idle: 'درخواست استعلام',
  pending: 'در حال ثبت درخواست...',
  success: 'درخواست آزمایشی شما ثبت شد.',
  error: 'تلاش مجدد'
}
</script>

<template>
  <div class="container product-page">
    <nav class="category-path" aria-label="مسیر صفحه">
      <ol class="list-unstyled mb-0">
        <li><NuxtLink to="/">صفحه اصلی</NuxtLink></li>
        <li>
          <span aria-hidden="true">/</span>
          <NuxtLink :to="'/category/' + category.slug">{{ category.name }}</NuxtLink>
        </li>
        <li>
          <span aria-hidden="true">/</span>
          <bdi aria-current="page">{{ product.name }}</bdi>
        </li>
      </ol>
    </nav>

    <div class="product-overview">
      <img class="detail-image" :src="'/images/' + product.slug + '.webp'"
           :srcset="imageSrcset(product.slug, 'product')" :alt="product.name"
           sizes="(min-width: 1056px) 405px, (min-width: 768px) calc(41vw - 29px), calc(82vw - 26px)"
           width="1024" height="1024" loading="eager" fetchpriority="high">

      <div class="product-info">
        <span class="eyebrow">{{ category.name }}</span>
        <h1><bdi>{{ product.name }}</bdi></h1>
        <p class="detail-description">{{ product.description }}</p>

        <div class="inquiry">
          <div class="inquiry-actions">
            <p class="detail-price">
              <bdi>{{ product.price.toLocaleString('fa-IR') }}</bdi> <span>تومان</span>
            </p>
            <button type="button" class="btn btn-primary" :class="{ 'is-success': state === 'success' }"
                    :aria-disabled="locked" aria-describedby="inquiry-note" @click="submit">
              {{ labels[state] }}
              <svg v-if="state !== 'pending'" width="20" height="20" viewBox="0 0 22 22"
                   fill="none" stroke="currentColor" stroke-width="1.75"
                   stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path v-if="state === 'success'" d="m3 11 5 5L19 5"/>
                <path v-else d="M20 11H2m7-7-7 7 7 7"/>
              </svg>
            </button>
          </div>
          <p id="inquiry-note" class="muted">قیمت و اطلاعات محصول صرفاً آزمایشی هستند.</p>
          <span class="visually-hidden" role="status" aria-atomic="true">{{ locked ? labels[state] : '' }}</span>
          <p v-if="state === 'error'" role="alert">ثبت درخواست ناموفق بود. لطفاً دوباره تلاش کنید.</p>
        </div>

        <section class="specifications" aria-labelledby="specs-heading">
          <h2 id="specs-heading">مشخصات محصول</h2>
          <dl class="specs">
            <div v-for="(value, name) in product.specs" :key="name">
              <dt>{{ name }}</dt>
              <dd><bdi>{{ value }}</bdi></dd>
            </div>
          </dl>
        </section>
      </div>
    </div>

    <ProductComparison v-if="related[0]" :product="product" :alternative="related[0]" />
  </div>
</template>
