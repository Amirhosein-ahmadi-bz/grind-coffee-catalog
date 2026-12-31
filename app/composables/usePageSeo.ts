type Crumb = { name: string; path: string }

export function usePageSeo(title: string, description: string, path: string, crumbs: Crumb[] = []) {
  const { siteUrl, allowIndex } = useRuntimeConfig().public
  const canonical = new URL(path, siteUrl).href
  const indexable = String(allowIndex) === 'true'
  useSeoMeta({
    title, description,
    robots: indexable ? 'index, follow' : 'noindex, follow',
    ogTitle: title, ogDescription: description, ogUrl: canonical,
    ogLocale: 'fa_IR', ogSiteName: 'گرایند', ogType: 'website'
  })
  useHead({ link: [{ rel: 'canonical', href: canonical }] })
  if (!crumbs.length) return

  const trail = [{ name: 'صفحه اصلی', path: '/' }, ...crumbs]
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ name, path }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: new URL(path, siteUrl).href
    }))
  }
  useHead({ script: [{
    key: 'breadcrumbs', type: 'application/ld+json',
    textContent: JSON.stringify(schema).replace(/</g, '\\u003c')
  }] })
}
