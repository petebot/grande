import { resolveHours, type ResolvedHours, type ResolveHoursInput } from './resolve'

const MAX_REFRESH_DELAY_MS = 5 * 60 * 1_000

export function observeLiveHours(
  refreshInput: Omit<ResolveHoursInput, 'now'>,
  update: (hours: ResolvedHours) => void,
): () => void {
  let refreshTimer: number | undefined

  function scheduleRefresh(): void {
    const now = new Date()
    const hours = resolveHours({ ...refreshInput, now })
    update(hours)

    const transitionAt = hours.nextTransition
      ? new Date(hours.nextTransition.at).getTime()
      : undefined
    const delay =
      transitionAt !== undefined && transitionAt > now.getTime()
        ? Math.min(MAX_REFRESH_DELAY_MS, transitionAt - now.getTime())
        : MAX_REFRESH_DELAY_MS

    refreshTimer = window.setTimeout(scheduleRefresh, Math.max(1, delay))
  }

  function refreshWhenVisible(): void {
    if (document.visibilityState !== 'visible') return
    if (refreshTimer) window.clearTimeout(refreshTimer)
    scheduleRefresh()
  }

  scheduleRefresh()
  document.addEventListener('visibilitychange', refreshWhenVisible)

  return () => {
    if (refreshTimer) window.clearTimeout(refreshTimer)
    document.removeEventListener('visibilitychange', refreshWhenVisible)
  }
}
