import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync, statSync } from 'node:fs'
import { imageSrcset } from '../app/utils/imageSrcset.ts'

const images = new URL('../public/images/', import.meta.url)

test('responsive sources exist, increase in width and end with the original WebP', () => {
  const originals = readdirSync(images).filter(f => f.endsWith('.webp') && f !== 'hero-lifestyle.webp')
  for (const file of originals) {
    const name = file.slice(0, -5)
    const kind = name.startsWith('category-') ? 'category' :
      name === 'hero' ? 'hero' : name === 'guide-brewing' ? 'guide' : 'product'
    const candidates = imageSrcset(name, kind).split(', ')
    const largest = { hero: 1536, guide: 1200, category: 800, product: 1024 }[kind]
    assert.equal(candidates.at(-1), '/images/' + file + ' ' + largest + 'w')
    assert.ok(candidates.length > 1)
    let previous = 0
    for (const candidate of candidates.slice(0, -1)) {
      const [path, descriptor] = candidate.split(' ')
      const width = parseInt(descriptor, 10)
      assert.ok(width > previous && width < largest)
      assert.equal(path, '/images/responsive/' + name + '-' + width + '.webp')
      const bytes = statSync(new URL(path.slice('/images/'.length), images)).size
      assert.ok(bytes > 0 && bytes < statSync(new URL(file, images)).size)
      previous = width
    }
  }
})
