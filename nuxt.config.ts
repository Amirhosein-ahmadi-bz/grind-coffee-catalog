import type { NitroConfig } from 'nitropack/types'

export default defineNuxtConfig({
  ssr: true,
  css: ['bootstrap/dist/css/bootstrap.rtl.min.css', '~/assets/scss/main.scss'],
  hooks: {
    'nitro:config'(config) {
      // Nuxt's fallback schema omits the Nitro asset compression option.
      Object.assign(config, { compressPublicAssets: true } satisfies NitroConfig)
    }
  },
  runtimeConfig: { public: { siteUrl: 'http://localhost:3000', allowIndex: false } },
  app: {
    head: {
      htmlAttrs: { lang: 'fa-IR', dir: 'rtl' },
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      link: [
        { rel: 'preload', href: '/fonts/Vazirmatn.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }
      ]
    }
  },
  typescript: { strict: true },
  devtools: { enabled: false }
})
