import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  HUNG_STREAM_BASE_TIMEOUT_MS,
  HUNG_STREAM_MAX_TIMEOUT_MS,
  getHungStreamTimeoutMs,
} from './hungStreamDetection.ts'

describe('getHungStreamTimeoutMs', () => {
  it('starts at the base timeout when nothing has been restarted', () => {
    assert.equal(getHungStreamTimeoutMs(0), HUNG_STREAM_BASE_TIMEOUT_MS)
    assert.equal(HUNG_STREAM_BASE_TIMEOUT_MS, 15_000)
  })

  it('doubles after each restart that produced no transcript', () => {
    assert.equal(getHungStreamTimeoutMs(1), 30_000)
    assert.equal(getHungStreamTimeoutMs(2), 60_000)
    assert.equal(getHungStreamTimeoutMs(3), 120_000)
  })

  it('is capped so a genuinely hung stream is still recovered', () => {
    assert.equal(getHungStreamTimeoutMs(10), HUNG_STREAM_MAX_TIMEOUT_MS)
    assert.equal(getHungStreamTimeoutMs(1000), HUNG_STREAM_MAX_TIMEOUT_MS)
  })

  it('treats invalid counts as no restarts', () => {
    assert.equal(getHungStreamTimeoutMs(-3), HUNG_STREAM_BASE_TIMEOUT_MS)
    assert.equal(getHungStreamTimeoutMs(Number.NaN), HUNG_STREAM_BASE_TIMEOUT_MS)
  })
})
