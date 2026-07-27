import type { ResolvedHours } from './resolve'

export const OPENING_SOON_WINDOW_MS = 60 * 60 * 1_000
export const CLOSING_SOON_WINDOW_MS = 30 * 60 * 1_000

export type HoursStatusKind = 'open' | 'closed' | 'opening-soon' | 'closing-soon'

export interface HoursStatusPresentation {
  readonly kind: HoursStatusKind
  readonly label: 'Open now' | 'Closed now' | 'Opening soon' | 'Closing soon'
}

export function presentHoursStatus(hours: ResolvedHours): HoursStatusPresentation {
  const millisecondsUntilTransition = hours.nextTransition
    ? Date.parse(hours.nextTransition.at) - Date.parse(hours.resolvedAt)
    : Number.POSITIVE_INFINITY

  if (
    hours.status === 'open' &&
    hours.nextTransition?.status === 'closed' &&
    millisecondsUntilTransition > 0 &&
    millisecondsUntilTransition <= CLOSING_SOON_WINDOW_MS
  ) {
    return { kind: 'closing-soon', label: 'Closing soon' }
  }

  if (
    hours.status === 'closed' &&
    hours.nextTransition?.status === 'open' &&
    millisecondsUntilTransition > 0 &&
    millisecondsUntilTransition <= OPENING_SOON_WINDOW_MS
  ) {
    return { kind: 'opening-soon', label: 'Opening soon' }
  }

  return hours.status === 'open'
    ? { kind: 'open', label: 'Open now' }
    : { kind: 'closed', label: 'Closed now' }
}
