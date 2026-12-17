export interface LastRegistration {
  socketId: string | undefined
  targetLanguage: string
  at: number
}

/** Registration is requested from several places at once (connect, language effect, Start button). */
const DUPLICATE_REGISTRATION_WINDOW_MS = 1000

/**
 * True when an identical setTargetLanguage was just emitted for this socket, so the
 * new request would only be a redundant duplicate. A different language or a new
 * socket (after a reconnect) always registers.
 */
export function shouldSkipDuplicateRegistration(
  last: LastRegistration | null,
  socketId: string | undefined,
  targetLanguage: string,
  now: number
): boolean {
  if (!last) return false
  return (
    last.socketId === socketId &&
    last.targetLanguage === targetLanguage &&
    now - last.at < DUPLICATE_REGISTRATION_WINDOW_MS
  )
}
