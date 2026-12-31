<script setup lang="ts">
const location = useRouter().currentRoute
const search = useState<string>('catalog-search')
const draft = useState('header-search-draft', () => search.value)
watch(search, value => { draft.value = value })

async function submitSearch() {
  const q = draft.value.trim()
  const query = location.value.path === '/' ? { ...location.value.query, category: undefined } : {}
  await navigateTo({ path: '/', query: { ...query, q: q || undefined }, hash: '#catalog' })
  search.value = draft.value = q
}

const toggle = ref<HTMLButtonElement>()
const drawer = ref<HTMLDialogElement>()
const expanded = ref(false)
function openDrawer() {
  drawer.value?.showModal()
  expanded.value = true
}
function closeDrawer() {
  if (!drawer.value?.open) return
  drawer.value.close()
  expanded.value = false
  toggle.value?.focus({ preventScroll: true })
}
function trapTab(event: KeyboardEvent) {
  const items = drawer.value?.querySelectorAll<HTMLElement>('button, a[href]')
  if (!items?.length) return
  const first = items[0]!
  const last = items[items.length - 1]!
  if (document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  }
}
watch(() => location.value.fullPath, closeDrawer)
onMounted(() => {
  const desktop = window.matchMedia('(min-width: 992px)')
  desktop.addEventListener('change', closeDrawer)
  onBeforeUnmount(() => desktop.removeEventListener('change', closeDrawer))
})
</script>

<template>
  <header class="site-header">
    <div class="brand-strip">کاتالوگ تخصصی ابزار و تجهیزات قهوه</div>
    <div class="container header-main">
      <button ref="toggle" type="button" class="icon-button d-lg-none" aria-label="باز کردن منو"
              aria-controls="mobile-nav" :aria-expanded="expanded" @click="openDrawer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>
      </button>
      <NuxtLink class="brand" to="/">گرایند<span>تجهیزات تخصصی قهوه</span></NuxtLink>
      <form class="header-search" role="search" action="/" @submit.prevent="submitSearch">
        <input v-model="draft" name="q" type="search" aria-label="جست‌وجو در تجهیزات قهوه"
               placeholder="جست‌وجو در تجهیزات قهوه..." enterkeyhint="search">
        <button type="submit" class="icon-button" aria-label="جست‌وجو">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
        </button>
      </form>
      <NuxtLink aria-current-value="false" class="btn btn-primary d-none d-lg-inline-flex" to="/#catalog">
        مشاهده کاتالوگ <span aria-hidden="true">←</span>
      </NuxtLink>
    </div>
    <div class="desktop-nav d-none d-lg-block">
      <HeaderNav class="container" />
    </div>
    <dialog id="mobile-nav" ref="drawer" aria-label="منوی اصلی" @cancel.prevent="closeDrawer"
            @click.self="closeDrawer" @keydown.tab="trapTab">
      <div class="drawer-content">
        <div class="drawer-heading">
          <span class="brand">گرایند</span>
          <button type="button" autofocus class="icon-button" aria-label="بستن منو" @click="closeDrawer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
          </button>
        </div>
        <HeaderNav @select="closeDrawer" />
      </div>
    </dialog>
  </header>
</template>

<style lang="scss">
.site-header {
  background: var(--white);
  border-block-end: 1px solid var(--line);
  .brand {
    color: var(--green);
    text-align: center;
    text-decoration: none;
  }
  nav a {
    display: flex;
    align-items: center;
    min-height: 44px;
    font-size: .875rem;
    color: var(--ink);
    text-decoration: none;
    &[aria-current] { color: var(--green); }
    &[aria-current] { font-weight: 600; }
    &:focus-visible { outline-offset: -3px; }
  }
}
.brand-strip {
  display: grid;
  place-items: center;
  min-height: 32px;
  color: var(--white);
  background: var(--green);
  font-size: .75rem;
}
.header-main {
  display: grid;
  align-items: center;
  grid-template-columns: 1fr minmax(360px, 480px) 1fr;
  gap: 16px;
  min-height: 88px;
  .brand { justify-self: start; }
  .btn { justify-self: end; }
}
.icon-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: var(--control-radius);
  background: transparent;
  color: var(--green);
  svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
}
.header-search {
  display: grid;
  align-items: center;
  grid-template-columns: 44px 1fr;
  background: var(--surface);
  border: 1px solid var(--gray);
  border-radius: var(--control-radius);
  &:focus-within { border-color: var(--green); box-shadow: 0 0 0 3px var(--bs-focus-ring-color); }
  input {
    grid-area: 1 / 2;
    min-width: 0;
    height: 44px;
    padding-inline: 4px 16px;
    background: transparent;
    color: var(--ink);
    border: 0;
    font-size: .875rem;
    &::placeholder { color: var(--muted); }
    &:focus-visible { outline: none; box-shadow: none; }
  }
  button { grid-area: 1 / 1; }
}
.desktop-nav {
  border-block-start: 1px solid var(--line);
  nav { display: flex; gap: 36px; min-height: 52px; }
  a {
    &:last-child { margin-inline-start: auto; }
    &[aria-current] { box-shadow: inset 0 -2px var(--green); }
  }
}
html:has(#mobile-nav[open]) { overflow: hidden; }
#mobile-nav {
  position: fixed;
  inset: 0;
  margin: 0;
  margin-inline-end: auto;
  width: min(85vw, 360px);
  height: 100%;
  max-height: none;
  border: 0;
  padding: 0;
  background: var(--white);
  overscroll-behavior: contain;
  &::backdrop { background: rgb(22 24 22 / 48%); }
  nav a {
    min-height: 56px;
    padding-inline: 12px;
    border-block-end: 1px solid var(--line);
    &[aria-current] { background: var(--soft); }
    &[aria-current] { border-inline-start: 3px solid var(--green); }
  }
}
.drawer-content { min-height: 100%; padding-inline: 16px; }
.drawer-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 84px;
  padding-inline-start: 12px;
  border-block-end: 1px solid var(--line);
}
@media (min-width: 992px) {
  .brand-strip { min-height: 26px; font-size: .8125rem; }
  .header-main {
    min-height: 70px;
    grid-template-columns: 1fr minmax(288px, 384px) 1fr;
    .icon-button { width: 36px; height: 36px; }
  }
  .header-search {
    grid-template-columns: 36px 1fr;
    input { height: 36px; }
  }
  .desktop-nav nav {
    gap: 28px;
    min-height: 42px;
    a { min-height: 40px; }
  }
}
@media (max-width: 991.98px) {
  .header-main {
    grid-template-columns: 1fr auto 1fr;
    padding-block: 12px 16px;
    gap: 12px;
    .brand { font-size: 1.75rem; }
  }
  .header-search { grid-column: 1 / -1; }
}
</style>
