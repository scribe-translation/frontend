import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { shouldSkipDuplicateRegistration } from './listenerRegistration.ts'

describe('shouldSkipDuplicateRegistration', () => {
  const last = { socketId: 'sock-1', targetLanguage: 'es', at: 10_000 }

  it('registers when nothing has been sent yet', () => {
    assert.equal(shouldSkipDuplicateRegistration(null, 'sock-1', 'es', 10_000), false)
  })

  it('skips the same socket and language sent moments ago', () => {
    assert.equal(shouldSkipDuplicateRegistration(last, 'sock-1', 'es', 10_005), true)
  })

  it('registers again once the window has passed', () => {
    assert.equal(shouldSkipDuplicateRegistration(last, 'sock-1', 'es', 12_000), false)
  })

  it('registers when the language changed', () => {
    assert.equal(shouldSkipDuplicateRegistration(last, 'sock-1', 'fr', 10_005), false)
  })

  it('registers on a new socket (after a reconnect)', () => {
    assert.equal(shouldSkipDuplicateRegistration(last, 'sock-2', 'es', 10_005), false)
  })
})
