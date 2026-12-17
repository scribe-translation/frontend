export interface IncomingTranslation {
  messageId?: string
  bubbleId?: string
  originalText: string
}

const MAX_MESSAGE_IDS = 1000
const MAX_TEXT_KEYS = 200
/** Fallback window for messages with no messageId (e.g. translationError-style paths). */
const TEXT_DEDUPE_WINDOW_MS = 10_000

/**
 * Decides whether an incoming translation should become a new bubble.
 *
 * The server assigns every queued translation a unique messageId and re-sends the
 * same messageId on retries and after reconnects, so messageId is the identity
 * that matters. Matching on text is NOT safe when a messageId exists: the
 * speaker's bubbleId is constant for a whole session, so identical text under a
 * new messageId is the speaker repeating a phrase, not a duplicate.
 */
export function createTranslationDedupe(now: () => number = Date.now) {
  const seenMessageIds = new Set<string>()
  const recentTextKeys = new Map<string, number>()

  function remember<K>(set: Set<K>, value: K, max: number) {
    set.add(value)
    if (set.size > max) {
      const oldest = set.values().next().value
      if (oldest !== undefined) set.delete(oldest)
    }
  }

  return {
    /** Returns true if the translation should be displayed (and records it). */
    shouldDisplay({ messageId, bubbleId, originalText }: IncomingTranslation): boolean {
      if (messageId) {
        if (seenMessageIds.has(messageId)) return false
        remember(seenMessageIds, messageId, MAX_MESSAGE_IDS)
        return true
      }

      const at = now()
      const key = `${bubbleId ?? ''}:${originalText.trim()}`
      const previous = recentTextKeys.get(key)
      if (previous !== undefined && at - previous < TEXT_DEDUPE_WINDOW_MS) {
        return false
      }

      recentTextKeys.delete(key)
      recentTextKeys.set(key, at)
      if (recentTextKeys.size > MAX_TEXT_KEYS) {
        const oldest = recentTextKeys.keys().next().value
        if (oldest !== undefined) recentTextKeys.delete(oldest)
      }
      return true
    },

    clear() {
      seenMessageIds.clear()
      recentTextKeys.clear()
    },
  }
}

export type TranslationDedupe = ReturnType<typeof createTranslationDedupe>
