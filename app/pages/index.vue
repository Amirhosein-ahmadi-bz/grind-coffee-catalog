<script setup lang="ts">
import {categories} from '~/utils/catalog.mjs'
usePageSeo('گرایند | کاتالوگ تجهیزات قهوه','مشاهده و مقایسه آسیاب، ابزار دم‌آوری و تجهیزات جانبی قهوه.','/')
const categorySummaries: Record<string, string> = {
  grinders: 'آسیاب‌های دستی و برقی',
  brewing: 'تجهیزات تهیه قهوه',
  accessories: 'ابزارهای تکمیلی قهوه'
}
const guideItems = [
  {
    slug: 'grinders',
    title: 'آسیاب قهوه',
    description: 'برای یک یا دو فنجان، آسیاب دستی جمع‌وجور است. اگر هر روز برای چند نفر قهوه درست می‌کنید، مدل برقی زمان کمتری می‌گیرد.',
    link: 'مشاهده آسیاب‌ها'
  },
  {
    slug: 'brewing',
    title: 'ابزار دم‌آوری',
    description: 'با دریپر، سرعت ریختن آب دست شماست. اگر در سفر هم قهوه دم می‌کنید، اروپرس را ببینید.',
    link: 'مشاهده ابزار دم‌آوری'
  },
  {
    slug: 'accessories',
    title: 'ترازو و کتل',
    description: 'با ترازو نسبت آب به قهوه را ثابت نگه دارید. دهانهٔ باریک کتل هم کمک می‌کند آب را آرام و یکنواخت بریزید.',
    link: 'مشاهده تجهیزات جانبی'
  }
]

// Keep keyboard navigation at the destination after Nuxt scrolls to a fragment.
const router = useRouter()
const nuxt = useNuxtApp()
function focusSection(hash: string) {
  const id = hash === '#catalog' ? 'catalog-heading'
    : hash === '#guide' ? 'guide-title'
    : hash === '#categories-title' ? 'categories-title' : null
  if (!id || document.activeElement?.closest('#catalog')) return
  document.getElementById(id)?.focus({ preventScroll: true })
}

onMounted(() => {
  if (!nuxt.isHydrating) focusSection(router.currentRoute.value.hash)
  const remove = router.afterEach(to => {
    if (to.path === '/') focusSection(to.hash)
  })
  onBeforeUnmount(remove)
})
</script>
<template><div>
  <section class="container hero" aria-labelledby="hero-title">
    <div class="row">
      <div class="col-md-6 col-lg-5 hero-copy">
        <span class="eyebrow">تجهیزات تخصصی قهوه</span>
        <h1 id="hero-title">قهوه خوب، از <span>ابزار درست</span> <span>شروع می‌شود.</span></h1>
        <p>از آسیاب تا دم‌آوری، ابزار مناسب را با توجه به روش تهیهٔ قهوه و بودجه‌تان انتخاب کنید.</p>
        <div class="hero-actions">
          <NuxtLink aria-current-value="false" to="/#catalog" class="btn btn-primary">
            مشاهده محصولات <span aria-hidden="true">←</span>
          </NuxtLink>
          <NuxtLink aria-current-value="false" to="/#guide" class="btn btn-outline-primary">راهنمای انتخاب</NuxtLink>
        </div>
      </div>
      <div class="col-md-6 col-lg-7 hero-media">
        <img src="/images/hero.webp" :srcset="imageSrcset('hero', 'hero')"
             sizes="(min-width: 992px) 720px, (min-width: 768px) 576px, (min-width: 576px) calc(92vw - 29px), calc(110.4vw - 35px)"
             width="1536" height="1024" loading="eager" fetchpriority="high"
             alt="آسیاب برقی با مخزن دانه‌های قهوه در کنار فنجان و چند دانه قهوه">
      </div>
    </div>
  </section>
  <section class="container section-space home-categories" aria-labelledby="categories-title">
    <div class="section-heading">
      <div>
        <h2 id="categories-title" tabindex="-1">دسته‌بندی محصولات</h2>
        <p>ابزار مورد نیازتان را بر اساس روش تهیهٔ قهوه پیدا کنید.</p>
      </div>
    </div>
    <div class="row">
      <div v-for="tile in categories" :key="tile.slug" class="col-12 col-lg-4">
        <NuxtLink :to="'/category/' + tile.slug" :class="['category-tile', 'tile-' + tile.slug]">
          <div>
            <h3>{{ tile.name }}</h3>
            <p>{{ categorySummaries[tile.slug] }}</p>
          </div>
          <img :src="'/images/category-' + tile.slug + '.webp'"
               :srcset="imageSrcset('category-' + tile.slug, 'category')"
               sizes="(min-width: 1200px) 205px, (min-width: 992px) 160px, 144px"
               alt="" width="800" height="800" loading="lazy" decoding="async">
          <span class="category-action">
            مشاهده دسته
            <svg width="22" height="18" viewBox="0 0 22 18" fill="none" stroke="currentColor"
                 stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 9H2m7-7L2 9l7 7"/>
            </svg>
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
  <CatalogGrid/>
  <section id="guide" class="container section-space guide" aria-labelledby="guide-title">
    <div class="row align-items-center">
      <div class="col-lg-7">
        <div class="guide-intro">
          <span>راهنمای انتخاب</span>
          <h2 id="guide-title" tabindex="-1">برای دم‌آوری قهوه به&nbsp;چه ابزارهایی نیاز داریم؟</h2>
          <p>برای شروع لازم نیست تجهیزات زیادی تهیه کنید. ابتدا روش دم‌آوری را انتخاب کنید، سپس آسیاب و ابزار اندازه‌گیری مناسب را پیدا کنید.</p>
        </div>
        <nav aria-label="انتخاب تجهیزات قهوه">
          <ul class="list-unstyled mb-0">
            <li v-for="item in guideItems" :key="item.slug">
              <h3>{{ item.title }}</h3>
              <p>{{ item.description }}</p>
              <NuxtLink :to="'/category/' + item.slug">
                {{ item.link }}
                <svg width="20" height="16" viewBox="0 0 22 18" fill="none" stroke="currentColor"
                     stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 9H2m7-7L2 9l7 7"/>
                </svg>
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
      <div class="col-lg-5">
        <img class="guide-image" src="/images/guide-brewing.webp"
             :srcset="imageSrcset('guide-brewing', 'guide')"
             sizes="(min-width: 1056px) 388px, (min-width: 992px) calc(41.67vw - 51px), calc(100vw - 80px)"
             width="1200" height="900"
             alt="آسیاب دستی و دریپر سبز روی قوری شیشه‌ای و ترازوی قهوه در کنار پنجره"
             loading="lazy" decoding="async">
      </div>
    </div>
  </section>
</div></template>
