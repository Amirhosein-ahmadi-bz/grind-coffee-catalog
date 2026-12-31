<script setup lang="ts">
import raw from '~/data/products.json'
import { categories, filterProducts, readCatalogQuery } from '~/utils/catalog.mjs'

const props = withDefaults(defineProps<{ initialCategory?: string }>(), { initialCategory: 'all' })
const route = useRoute()
const router = useRouter()
const options = [{ slug: 'all', name: 'همه محصولات' }, ...categories]
const selection = computed(() => readCatalogQuery(route.query, props.initialCategory))
const category = computed(() => selection.value.category)
const sort = computed(() => selection.value.sort)
const search = useState<string>('catalog-search')
const headerDraft = useState<string>('header-search-draft')
const field = ref<HTMLInputElement>()
const filters = ref<HTMLElement>()
const results = ref<HTMLElement>()
const visible = computed(() => filterProducts(raw, category.value, sort.value, search.value))
const changed = computed(() => category.value !== props.initialCategory || sort.value !== 'default' || !!search.value)
const { state, count, simulate, retry } = useCatalogLoad(() => visible.value.length, route.query.demo)
const loading = computed(() => state.value === 'loading')
const countLabel = computed(() => count.value === undefined ? '' : count.value.toLocaleString('fa-IR') + ' محصول')
const announcement = ref('')

watch(countLabel, (value, _, onCleanup) => {
  announcement.value = ''
  if (!value) return
  const timeout = setTimeout(() => { announcement.value = value }, 350)
  onCleanup(() => clearTimeout(timeout))
})

onMounted(() => {
  watch(() => route.query.demo, simulate, { immediate: true })
})

function retryLoad() {
  results.value?.focus()
  retry()
}

function showDemo(mode: 'loading' | 'error' | 'empty') {
  simulate(mode)
  if (mode === 'empty') updateSearch('محصول ناموجود')
  nextTick(() => {
    results.value?.focus({ preventScroll: true })
    field.value?.scrollIntoView({ block: 'start' })
  })
}

function updateQuery(changes: Record<string, string | undefined>) {
  const { path, query, hash } = router.currentRoute.value
  return router.replace({ path, query: { ...query, ...changes }, hash })
}

async function selectCategory(slug: string) {
  await updateQuery({ category: slug === 'all' ? undefined : slug })
  nextTick(() => {
    const row = filters.value
    const button = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!row || !button) return
    const { left, right } = button.getBoundingClientRect()
    const bounds = row.getBoundingClientRect()
    const inset = parseFloat(getComputedStyle(row).paddingInlineStart)
    const start = bounds.left + inset
    const end = bounds.right - inset
    if (left < start || right > end) {
      row.scrollBy({ left: left < start ? left - start : right - end })
    }
  })
}

function updateSearch(value: string) {
  search.value = headerDraft.value = value
  void updateQuery({ q: value || undefined })
}
function changeSort(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  void updateQuery({ sort: value === 'default' ? undefined : value })
}
function clearSearch() {
  updateSearch('')
  field.value?.focus()
}
function reset() {
  search.value = headerDraft.value = ''
  void updateQuery({ category: undefined, sort: undefined, q: undefined })
  field.value?.focus()
}
</script>

<template>
  <section id="catalog" class="section-space container" aria-labelledby="catalog-heading">
    <div v-if="initialCategory === 'all'" class="section-heading">
      <div>
        <h2 id="catalog-heading" tabindex="-1">تجهیزات تخصصی قهوه</h2>
        <p>ابزارهای مختلف را با هم مقایسه کنید.</p>
      </div>
    </div>
    <h2 v-else id="catalog-heading" class="visually-hidden">محصولات این دسته</h2>
    <div v-if="initialCategory === 'all'" ref="filters" class="catalog-filters" role="group" aria-label="دسته‌بندی محصولات">
      <button v-for="option in options" :key="option.slug" type="button" class="btn"
              :aria-pressed="category === option.slug" @click="selectCategory(option.slug)">
        {{ option.name }}
      </button>
    </div>
    <div class="catalog-toolbar">
      <div class="catalog-search">
        <label for="search" class="visually-hidden">جست‌وجوی محصول</label>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>
        </svg>
        <input id="search" ref="field" type="search" class="form-control" placeholder="جست‌وجوی محصول..."
               :value="search" @input="updateSearch(($event.target as HTMLInputElement).value)">
        <button v-if="search" type="button" aria-label="پاک کردن جست‌وجو" @click="clearSearch">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M4 4l12 12M16 4 4 16"/>
          </svg>
        </button>
      </div>
      <div class="catalog-feedback">
        <span v-if="countLabel" class="catalog-count" :aria-hidden="!!announcement">{{ countLabel }}</span>
        <span role="status" aria-atomic="true" :class="{ 'visually-hidden': !loading }">
          {{ loading ? 'در حال دریافت محصولات...' : announcement }}
        </span>
      </div>
      <label for="sort" class="visually-hidden">مرتب‌سازی قیمت</label>
      <select id="sort" :value="sort" class="form-select" @change="changeSort">
        <option value="default">ترتیب پیش‌فرض</option>
        <option value="asc">ارزان‌ترین</option>
        <option value="desc">گران‌ترین</option>
      </select>
      <button v-if="changed" type="button" class="btn catalog-reset" @click="reset">حذف فیلترها</button>
    </div>
    <div ref="results" class="catalog-results" role="group" aria-label="نتایج محصولات"
         tabindex="-1" :aria-busy="loading">
      <div v-if="loading" class="row row-cols-2 product-grid" aria-hidden="true">
        <div v-for="i in visible.length || 1" :key="i">
          <CatalogSkeleton />
        </div>
      </div>
      <CatalogError v-else-if="state === 'error'" @retry="retryLoad" />
      <CatalogEmpty v-else-if="state === 'empty'" @reset="reset" />
      <div v-else class="row row-cols-2 product-grid">
        <div v-for="(p, index) in visible" :key="p.id">
          <!-- Either first-row image can be the category page's largest paint. -->
          <ProductCard :product="p" :eager="initialCategory !== 'all' && index < 2" />
        </div>
      </div>
    </div>
    <details class="demo-tools mt-4">
      <summary>ابزار نمایش حالت‌های آزمایشی</summary>
      <div class="d-flex flex-wrap gap-2 mt-3">
        <button type="button" class="btn btn-outline-secondary" @click="showDemo('loading')">بارگذاری آزمایشی</button>
        <button type="button" class="btn btn-outline-secondary" @click="showDemo('error')">شبیه‌سازی خطا</button>
        <button type="button" class="btn btn-outline-secondary" @click="showDemo('empty')">بدون نتیجه</button>
      </div>
    </details>
  </section>
</template>
