<script setup lang="ts">
import { categories } from '~/utils/catalog.mjs'

const route = useRoute()
const match = categories.find(item => item.slug === route.params.slug)
if (!match) {
  throw createError({ statusCode: 404, statusMessage: 'Category not found' })
}

const category = match
const title = category.pageTitle ?? category.name
const path = '/category/' + category.slug
usePageSeo(title + ' | گرایند', category.description, path, [
  { name: 'دسته‌بندی محصولات', path: '/#categories-title' },
  { name: category.name, path }
])
</script>

<template>
  <div class="category-page">
    <div class="container">
      <nav class="category-path" aria-label="مسیر صفحه">
        <ol class="list-unstyled mb-0">
          <li><NuxtLink to="/">صفحه اصلی</NuxtLink></li>
          <li>
            <span aria-hidden="true">/</span>
            <NuxtLink to="/#categories-title">دسته‌بندی محصولات</NuxtLink>
          </li>
          <li>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ category.name }}</span>
          </li>
        </ol>
      </nav>

      <section :class="['category-intro', 'tile-' + category.slug]" aria-labelledby="category-title">
        <div>
          <h1 id="category-title">{{ title }}</h1>
          <p>{{ category.description }}</p>
        </div>
        <img :src="'/images/category-' + category.slug + '.webp'"
             :srcset="imageSrcset('category-' + category.slug, 'category')"
             sizes="(min-width: 992px) 172px, (min-width: 768px) 216px, 152px" :alt="category.imageAlt ?? ''"
             width="800" height="800" loading="eager" fetchpriority="high">
      </section>
    </div>
    <CatalogGrid :key="category.slug" :initial-category="category.slug" />
  </div>
</template>
