/** How long we tolerate recent speech-like audio with no transcript before assuming the STT stream is hung. */
export const HUNG_STREAM_BASE_TIMEOUT_MS = 15_000
export const HUNG_STREAM_MAX_TIMEOUT_MS = 5 * 60_000

/**
 * Audio that looks like speech to the noise gate (music, singing, a noisy room) is
 * not always transcribed, so "no transcript" does not prove the stream is hung.
 * Back off exponentially after each restart that still produced no transcript,
 * instead of tearing down and recreating the stream every 15s. The caller resets
 * the count as soon as any transcript arrives.
 */
export function getHungStreamTimeoutMs(consecutiveEmptyRestarts: number): number {
  const restarts = Number.isFinite(consecutiveEmptyRestarts)
    ? Math.max(0, Math.floor(consecutiveEmptyRestarts))
    : 0
  // 2 ** 30 is far past the cap; clamping the exponent avoids Infinity for huge counts.
  const timeout = HUNG_STREAM_BASE_TIMEOUT_MS * 2 ** Math.min(restarts, 30)
  return Math.min(timeout, HUNG_STREAM_MAX_TIMEOUT_MS)
}
