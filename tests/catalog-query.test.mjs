import test from 'node:test'
import assert from 'node:assert/strict'
import { readCatalogQuery, filterProducts } from '../app/utils/catalog.mjs'

test('restore shared selection and reject invalid or duplicate parameters', () => {
  assert.deepEqual(readCatalogQuery({ category: 'brewing', sort: 'desc' }), { category: 'brewing', sort: 'desc' })
  assert.deepEqual(readCatalogQuery({ category: ['brewing'], sort: 'cheap' }), { category: 'all', sort: 'default' })
})

test('URL filters cannot override a dedicated category', () => {
  assert.equal(readCatalogQuery({ category: 'brewing' }, 'grinders').category, 'grinders')
})

test('Persian and Arabic digits match the Latin model number', () => {
  const items = [{ name: 'دریپر V60' }]
  for (const term of ['v۶۰', 'V ٦٠', 'دریپرV60']) {
    assert.deepEqual(filterProducts(items, 'all', 'default', term), items)
  }
})
