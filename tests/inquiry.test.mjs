import test from 'node:test'
import assert from 'node:assert/strict'
import { effectScope } from 'vue'
import { useProductInquiry } from '../app/composables/useProductInquiry.ts'

function setup(t, shouldFail = () => false) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const scope = effectScope()
  const success = t.mock.fn()
  const inquiry = scope.run(() => useProductInquiry(shouldFail, success))
  t.after(() => scope.stop())
  return { ...inquiry, scope, success }
}

test('rapid inquiries complete once, only after the simulation finishes', t => {
  const { submit, state, success, locked } = setup(t)
  assert.equal(state.value, 'idle')
  submit()
  t.mock.timers.tick(300)
  submit()
  t.mock.timers.tick(299)
  assert.equal(state.value, 'pending')
  assert.equal(locked.value, true)
  assert.equal(success.mock.callCount(), 0)
  t.mock.timers.tick(1)
  assert.equal(state.value, 'success')
  submit()
  t.mock.timers.tick(1000)
  assert.equal(success.mock.callCount(), 1)
})

test('failures remain retryable and only a successful retry converts', t => {
  let fail = true
  const { submit, state, success, locked } = setup(t, () => fail)
  for (let attempt = 0; attempt < 2; attempt++) {
    submit()
    assert.equal(state.value, 'pending')
    t.mock.timers.tick(600)
    assert.equal(state.value, 'error')
    assert.equal(locked.value, false)
    assert.equal(success.mock.callCount(), 0)
  }
  fail = false
  submit()
  t.mock.timers.tick(600)
  assert.equal(state.value, 'success')
  assert.equal(success.mock.callCount(), 1)
})

test('disposing a product page cancels its pending conversion', t => {
  const { submit, scope, success } = setup(t)
  submit()
  t.mock.timers.tick(599)
  scope.stop()
  t.mock.timers.tick(1000)
  assert.equal(success.mock.callCount(), 0)
})
