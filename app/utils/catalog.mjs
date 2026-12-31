export const categories = [
  {
    slug: 'grinders',
    name: 'آسیاب قهوه',
    description: 'آسیاب‌های دستی و برقی برای آماده‌سازی دانه قهوه متناسب با روش دم‌آوری.'
  },
  {
    slug: 'brewing',
    name: 'ابزار دم‌آوری',
    description: 'ابزارهای دم‌آوری دستی برای تهیه قهوه با روش‌های چکه‌ای و فشاری.',
    imageAlt: 'دریپر روی قوری شیشه‌ای و قهوه‌ساز فشاری'
  },
  {
    slug: 'accessories',
    name: 'تجهیزات جانبی',
    pageTitle: 'تجهیزات جانبی قهوه',
    description: 'ابزارهای اندازه‌گیری و کنترل جریان آب برای دم‌آوری دقیق‌تر قهوه.',
    imageAlt: 'ترازوی دیجیتال و کتل گردن‌غازی'
  }
]
function normalizeSearch(text) {
  return text.normalize('NFKC')
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/[\u0640\u064b-\u065f]/g, '')
    .replace(/[\s\u200c-\u200f]+/g, '').toLowerCase()
}

export function readCatalogQuery(query, initialCategory = 'all') {
  const category = initialCategory === 'all' && categories.some(c => c.slug === query.category)
    ? query.category : initialCategory
  const sort = query.sort === 'asc' || query.sort === 'desc' ? query.sort : 'default'
  return { category, sort }
}

export function filterProducts(items, category = 'all', sort = 'default', search = '') {
  const q = normalizeSearch(search)
  const result = items.filter(p =>
    (category === 'all' || p.category === category) && (!q || normalizeSearch(p.name).includes(q))
  )
  if (sort === 'asc') return result.sort((a, b) => a.price - b.price)
  if (sort === 'desc') return result.sort((a, b) => b.price - a.price)
  return result
}
const formatter = new Intl.NumberFormat('fa-IR')
export function price(value) {
  return formatter.format(value) + ' تومان'
}

export function eventPayload(event, product) {
  const item = {
    item_id: String(product.id),
    item_name: product.name,
    price: product.price * 10 // UI prices are in toman, event prices in rials.
  }
  return { event, ecommerce: { currency: 'IRR', items: [item] }, demo: true }
}
