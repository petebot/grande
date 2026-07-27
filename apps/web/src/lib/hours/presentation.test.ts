import { BUSINESS_TIMEZONE } from '@grande/content'
import { describe, expect, it } from 'vitest'

import { developmentContentFixture } from '../../../../../packages/content/test/fixtures/development-content'
import { presentHoursStatus } from './presentation'
import { resolveHours } from './resolve'

function statusAt(now: string) {
  return presentHoursStatus(
    resolveHours({
      hoursExceptions: developmentContentFixture.hoursExceptions,
      now: new Date(now),
      timeZone: BUSINESS_TIMEZONE,
      weeklySchedule: developmentContentFixture.weeklySchedule,
    }),
  )
}

describe('presentHoursStatus', () => {
  it('switches to opening soon for the final hour before an opening', () => {
    expect(statusAt('2030-07-16T19:59:00.000Z')).toEqual({
      kind: 'closed',
      label: 'Closed now',
    })
    expect(statusAt('2030-07-16T20:00:00.000Z')).toEqual({
      kind: 'opening-soon',
      label: 'Opening soon',
    })
  })

  it('switches to closing soon for the final half hour before closing', () => {
    expect(statusAt('2030-07-17T00:29:00.000Z')).toEqual({
      kind: 'open',
      label: 'Open now',
    })
    expect(statusAt('2030-07-17T00:30:00.000Z')).toEqual({
      kind: 'closing-soon',
      label: 'Closing soon',
    })
  })

  it('returns the boundary status at the exact opening and closing instants', () => {
    expect(statusAt('2030-07-16T21:00:00.000Z')).toEqual({
      kind: 'open',
      label: 'Open now',
    })
    expect(statusAt('2030-07-17T01:00:00.000Z')).toEqual({
      kind: 'closed',
      label: 'Closed now',
    })
  })
})
