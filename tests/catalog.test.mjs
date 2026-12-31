import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {filterProducts,eventPayload} from '../app/utils/catalog.mjs';const items=JSON.parse(readFileSync(new URL('../app/data/products.json',import.meta.url)));
test('six unique products',()=>{assert.equal(items.length,6);assert.equal(new Set(items.map(x=>x.slug)).size,6)});test('category',()=>assert.equal(filterProducts(items,'grinders').length,2));test('ascending and descending without mutation',()=>{assert.equal(filterProducts(items,'all','asc')[0].id,3);assert.equal(filterProducts(items,'all','desc')[0].id,2);assert.equal(items[0].id,1)});test('empty and search',()=>{assert.equal(filterProducts(items,'all','default','ناموجود').length,0);assert.equal(filterProducts(items,'all','default','آسیاب').length,2)});test('synthetic event and rial conversion',()=>{const e=eventPayload('generate_lead',items[0]);assert.equal(e.demo,true);assert.equal(e.ecommerce.items[0].price,38000000);assert.equal(e.ecommerce.currency,'IRR')});

test('category, query and price ordering compose without changing the source', () => {
  const ids = (...args) => filterProducts(items, ...args).map(p => p.id)
  assert.deepEqual(ids('grinders', 'desc', 'آسياب'), [2, 1])
  assert.deepEqual(ids('brewing', 'asc'), [3, 4])
  assert.deepEqual(ids('accessories', 'desc'), [6, 5])
  assert.deepEqual(ids('brewing', 'default', 'كتل'), [])
  assert.deepEqual(ids(), [1, 2, 3, 4, 5, 6])
})
test('Persian search normalizes letters and half spaces on both sides', () => {
  for (const q of ['كتل گردن غازي', 'کتل گردن‌غازی']) {
    assert.equal(filterProducts(items, 'all', 'default', q)[0].id, 6)
  }
  assert.equal(filterProducts(items, 'brewing', 'default', ' v60 ')[0].id, 3)
})
