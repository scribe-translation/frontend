import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createTranslationDedupe } from './translationDedupe.ts'

function setup() {
  let now = 1_000_000
  const dedupe = createTranslationDedupe(() => now)
  const advance = (ms: number) => {
    now += ms
  }
  return { dedupe, advance }
}

describe('createTranslationDedupe', () => {
  it('drops a redelivery of the same messageId', () => {
    const { dedupe } = setup()
    const message = { messageId: 'msg-1', bubbleId: 'b', originalText: 'Amen.' }
    assert.equal(dedupe.shouldDisplay(message), true)
    assert.equal(dedupe.shouldDisplay(message), false)
  })

  it('shows a genuinely repeated phrase that has its own messageId', () => {
    // bubbleId is constant for a whole speaker session, so identical text
    // under a new messageId is the speaker repeating themselves, not a duplicate.
    const { dedupe } = setup()
    assert.equal(dedupe.shouldDisplay({ messageId: 'msg-1', bubbleId: 'b', originalText: 'Amen.' }), true)
    assert.equal(dedupe.shouldDisplay({ messageId: 'msg-2', bubbleId: 'b', originalText: 'Amen.' }), true)
  })

  it('falls back to short-window text dedupe when there is no messageId', () => {
    const { dedupe, advance } = setup()
    const message = { bubbleId: 'b', originalText: 'Hello' }
    assert.equal(dedupe.shouldDisplay(message), true)
    advance(2_000)
    assert.equal(dedupe.shouldDisplay(message), false)
    advance(10_000)
    assert.equal(dedupe.shouldDisplay(message), true)
  })

  it('remembers messageIds beyond the old 200-entry text cap', () => {
    const { dedupe } = setup()
    for (let i = 0; i < 300; i++) {
      dedupe.shouldDisplay({ messageId: `msg-${i}`, bubbleId: 'b', originalText: `t${i}` })
    }
    assert.equal(dedupe.shouldDisplay({ messageId: 'msg-299', bubbleId: 'b', originalText: 't299' }), false)
  })

  it('forgets everything on clear', () => {
    const { dedupe } = setup()
    dedupe.shouldDisplay({ messageId: 'msg-1', bubbleId: 'b', originalText: 'Amen.' })
    dedupe.clear()
    assert.equal(dedupe.shouldDisplay({ messageId: 'msg-1', bubbleId: 'b', originalText: 'Amen.' }), true)
  })
})
