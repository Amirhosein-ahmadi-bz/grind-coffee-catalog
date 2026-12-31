// Standalone check against a running build. Uses an external Playwright Core install.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core')
const baseURL = process.argv[2] || 'http://localhost:3000'
const browser = await chromium.launch({ channel: 'chrome' })

try {
  const page = await browser.newPage({ baseURL, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  const open = async path => {
    await page.goto(path)
    await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__)
  }
  const focused = async selector => {
    await page.waitForFunction(s => document.activeElement?.matches(s), selector)
    await page.waitForFunction(s => {
      const { top, bottom } = document.querySelector(s).getBoundingClientRect()
      return top >= -1 && bottom <= innerHeight
    }, selector)
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await open('/')
    assert.equal(await page.locator('a[href*="#"][aria-current="page"]').count(), 0)
    await page.press('.hero-actions a:first-child', 'Enter')
    await focused('#catalog-heading')
    await page.keyboard.press('Tab')
    await focused('.catalog-filters button:first-child')
    await page.press('footer a[href="/#guide"]', 'Enter')
    await focused('#guide-title')
    await page.keyboard.press('Tab')
    await focused('#guide li:first-child a')

    for (const path of ['/', '/category/grinders', '/product/v60']) {
      await open(path)
      await page.fill('.header-search input', 'V60')
      await page.press('.header-search input', 'Enter')
      await focused('#catalog-heading')
      assert.equal(await page.innerText('.catalog-count'), '۱ محصول')
      await page.fill('#search', 'آسیاب')
      await page.waitForURL(u => u.searchParams.get('q') === 'آسیاب')
      await focused('#search')
      await page.waitForFunction(() => document.querySelector('.catalog-feedback [role=status]').textContent === '۲ محصول')
      const tree = await page.locator('.catalog-feedback').ariaSnapshot()
      assert.equal(tree.split('۲ محصول').length - 1, 1)
    }
    console.log(width, 'section focus, keyboard order, current links, count and search focus passed')
  }
} finally {
  await browser.close()
}
