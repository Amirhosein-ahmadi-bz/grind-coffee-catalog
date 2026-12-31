<script setup lang="ts">
import { categories } from '~/utils/catalog.mjs'

function backToTop() {
  document.querySelector<HTMLAnchorElement>('.site-header .brand')?.focus({ preventScroll: true })
  // The global scroll-behavior rule enables smooth scrolling only when motion is allowed.
  window.scrollTo({ top: 0, behavior: 'auto' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="row">
        <div class="col-12 col-md-6">
          <NuxtLink class="brand" to="/">گرایند<span>تجهیزات تخصصی قهوه</span></NuxtLink>
          <p class="footer-description">آشنایی با ابزارهای آسیاب، اندازه‌گیری و دم‌آوری قهوه.</p>
        </div>

        <nav class="col" aria-labelledby="footer-categories">
          <h2 id="footer-categories">تجهیزات قهوه</h2>
          <ul class="list-unstyled mb-0">
            <li v-for="category in categories" :key="category.slug">
              <NuxtLink :to="'/category/' + category.slug">{{ category.name }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <nav class="col" aria-labelledby="footer-quick-links">
          <h2 id="footer-quick-links">دسترسی سریع</h2>
          <ul class="list-unstyled mb-0">
            <li><NuxtLink aria-current-value="false" to="/#catalog">کاتالوگ محصولات</NuxtLink></li>
            <li><NuxtLink aria-current-value="false" to="/#guide">راهنمای انتخاب</NuxtLink></li>
          </ul>
        </nav>
      </div>

      <div class="footer-bottom">
        <p>این وب‌سایت یک کاتالوگ آزمایشی است و امکان خرید واقعی ندارد.</p>
        <button type="button" @click="backToTop">
          بازگشت به بالا
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor"
               stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 18V2m-7 7 7-7 7 7"/>
          </svg>
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.site-footer {
  --footer-accent: #b5c8bc;
  --footer-divider: #414742;
  padding-block: 64px 32px;
  background: var(--ink);
  color: var(--line);
  font-size: .875rem;

  p { margin: 0; line-height: 2; text-wrap: pretty; }
  .brand {
    color: var(--white);
    text-align: center;
    text-decoration: none;
    span { color: var(--footer-accent); }
  }
  .footer-description { margin-block-start: 16px; }
  h2 {
    font-size: 1rem;
    font-weight: 600;
    color: var(--white);
    margin-block-end: 12px;
  }
  nav a, button {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: inherit;
  }
  a:focus-visible, button:focus-visible {
    outline-color: var(--footer-accent);
    box-shadow: none;
  }
}
.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-block-start: 1px solid var(--footer-divider);
  padding-block-start: 20px;
  margin-block-start: 32px;

  p { font-size: .8125rem; }
  button {
    flex: none;
    gap: 8px;
    padding: 0;
    color: var(--footer-accent);
    background: transparent;
    border: 0;
    font-weight: 500;
  }
}
@media (min-width: 992px) {
  .site-footer {
    padding-block: 48px 24px;
    nav a, button { min-height: 36px; }
  }
  .footer-bottom { margin-block-start: 24px; padding-block-start: 16px; }
}
@media (max-width: 767.98px) {
  .site-footer {
    padding-block: 32px;
    .row { --bs-gutter-y: 24px; }
    .footer-description { margin-block-start: 12px; }
    h2 { margin-block-end: 4px; }
  }
  .footer-bottom {
    margin-block-start: 16px;
    padding-block-start: 16px;
    gap: 16px;
    p { font-size: .75rem; }
  }
}
@media (max-width: 359.98px) {
  .footer-bottom { flex-direction: column; align-items: start; gap: 8px; }
}
</style>
