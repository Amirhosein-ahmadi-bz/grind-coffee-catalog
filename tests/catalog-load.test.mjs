import test from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, ref } from 'vue'
import { useCatalogLoad } from '../app/composables/useCatalogLoad.ts'

function setup(t, mode) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const scope = effectScope()
  const matches = ref(6)
  const catalog = scope.run(() => useCatalogLoad(() => matches.value, mode))
  t.after(() => scope.stop())
  return { ...catalog, matches, scope }
}

test('only successful loads expose a count, including zero', t => {
  const { state, count, matches, simulate } = setup(t)
  assert.equal(state.value, 'ready')
  assert.equal(count.value, 6)
  simulate('loading')
  matches.value = 0
  assert.equal(state.value, 'loading')
  assert.equal(count.value, undefined)
  t.mock.timers.tick(900)
  assert.equal(state.value, 'empty')
  assert.equal(count.value, 0)
  matches.value = 2
  assert.equal(state.value, 'ready')
  assert.equal(count.value, 2)
})

test('initial error demo recovers with current filters and ignores duplicate retries', t => {
  const { state, count, simulate, retry, matches } = setup(t, 'error')
  assert.equal(state.value, 'loading')
  simulate('error')
  matches.value = 0
  t.mock.timers.tick(900)
  assert.equal(state.value, 'error')
  assert.equal(count.value, undefined)
  retry()
  assert.equal(state.value, 'loading')
  matches.value = 1
  t.mock.timers.tick(899)
  retry()
  t.mock.timers.tick(1)
  assert.equal(state.value, 'ready')
  assert.equal(count.value, 1)
  retry()
  assert.equal(state.value, 'ready')
})

test('repeat mode fails on each retry until replaced by another simulation', t => {
  const { simulate, retry, state, count } = setup(t)
  simulate('error-repeat')
  for (let i = 0; i < 3; i++) {
    t.mock.timers.tick(900)
    assert.equal(state.value, 'error')
    assert.equal(count.value, undefined)
    retry()
    assert.equal(state.value, 'loading')
  }
  simulate('loading')
  t.mock.timers.tick(900)
  assert.equal(state.value, 'ready')
})

test('switching to empty results cancels a pending error', t => {
  const { simulate, matches, state } = setup(t)
  simulate('error')
  t.mock.timers.tick(899)
  simulate('empty')
  matches.value = 0
  t.mock.timers.tick(1000)
  assert.equal(state.value, 'empty')
})

test('disposing the catalog cancels a pending response', t => {
  const { simulate, scope, state } = setup(t)
  simulate('error')
  scope.stop()
  t.mock.timers.tick(1000)
  assert.equal(state.value, 'loading')
})
