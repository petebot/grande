<script lang="ts">
  import type { WeeklyScheduleDay } from '@grande/content'
  import { onMount } from 'svelte'

  import { observeLiveHours } from '$lib/hours/live'
  import { presentHoursStatus, type HoursStatusPresentation } from '$lib/hours/presentation'
  import {
    weekdayForLocalDate,
    type ResolvedHours,
    type ResolveHoursInput,
  } from '$lib/hours/resolve'

  let {
    hours,
    refreshInput,
    schedule,
  }: {
    hours: ResolvedHours
    refreshInput: Omit<ResolveHoursInput, 'now'>
    schedule: readonly WeeklyScheduleDay[]
  } = $props()

  let clientHours = $state<ResolvedHours | undefined>()
  const currentHours = $derived(clientHours ?? hours)
  const currentDay = $derived(weekdayForLocalDate(currentHours.localDate))
  const timeZone = $derived(refreshInput.timeZone)

  onMount(() => observeLiveHours(refreshInput, (value) => (clientHours = value)))

  function dayName(day: WeeklyScheduleDay['day']): string {
    return `${day.slice(0, 1).toUpperCase()}${day.slice(1)}`
  }

  function localTime(value: string): string {
    const [hour, minute] = value.split(':').map(Number)

    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2000, 0, 1, hour, minute)))
  }

  function instantTime(value: string): string {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
    }).format(new Date(value))
  }

  function intervalLabel(opensAt: string, closesAt: string): string {
    const overnight = closesAt < opensAt ? ' next day' : ''
    return `${localTime(opensAt)}–${localTime(closesAt)}${overnight}`
  }

  function currentDayHoursLabel(): string {
    if (currentHours.today.intervals.length === 0) return 'Closed'

    return currentHours.today.intervals
      .map(({ opensAt, closesAt }) => `${instantTime(opensAt)}–${instantTime(closesAt)}`)
      .join(', ')
  }

  function currentDayStatus(): HoursStatusPresentation | null {
    const presentation = presentHoursStatus(currentHours)

    if (currentHours.status === 'open') return presentation
    if (currentHours.today.intervals.length === 0) return null

    const nextOpeningIsToday = currentHours.today.intervals.some(
      ({ opensAt }) => opensAt === currentHours.nextTransition?.at,
    )

    return presentation.kind === 'opening-soon' && !nextOpeningIsToday
      ? { kind: 'closed', label: 'Closed now' }
      : presentation
  }
</script>

<dl class="weekly-hours" data-testid="weekly-hours">
  {#each schedule as day (day.day)}
    {@const isToday = day.day === currentDay}
    {@const operationalStatus = isToday ? currentDayStatus() : null}
    <div class:today={isToday} aria-current={isToday ? 'date' : undefined}>
      <dt>
        <span>{dayName(day.day)}</span>
        {#if isToday}<span class="today-marker">Today</span>{/if}
      </dt>
      <dd>
        <span>
          {#if isToday}
            {currentDayHoursLabel()}
          {:else if day.intervals.length === 0}
            Closed
          {:else}
            {day.intervals
              .map(({ opensAt, closesAt }) => intervalLabel(opensAt, closesAt))
              .join(', ')}
          {/if}
        </span>
        {#if isToday && currentHours.today.source === 'exception'}
          <span class="special-hours">Special hours</span>
        {/if}
        {#if operationalStatus}
          <span
            class:open={operationalStatus.kind === 'open'}
            class:soon={operationalStatus.kind === 'opening-soon' ||
              operationalStatus.kind === 'closing-soon'}
            class="operational-status"
            data-testid="current-day-hours-status"
          >
            {operationalStatus.label}
          </span>
        {/if}
      </dd>
    </div>
  {/each}
</dl>

<style>
  .weekly-hours {
    display: grid;
    gap: 0;
    margin: 0;
  }

  .weekly-hours > div {
    display: grid;
    grid-template-columns: minmax(7rem, 0.8fr) 1.5fr;
    gap: var(--space-4);
    padding: var(--space-3) 0;
    border-bottom: var(--border-hairline);
  }

  .weekly-hours > div.today {
    padding-inline: var(--space-3);
    border-left: var(--border-strong);
    border-radius: var(--radius-small);
    background: var(--color-surface-page);
  }

  dt,
  dd {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  dt {
    align-content: flex-start;
    align-items: center;
    font-weight: 700;
  }

  dd {
    align-items: center;
    justify-content: flex-end;
    margin: 0;
    text-align: right;
  }

  .today-marker,
  .special-hours,
  .operational-status {
    width: max-content;
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-pill);
    font-size: var(--font-size-small);
    font-weight: 800;
    line-height: 1;
  }

  .today-marker,
  .special-hours {
    border: var(--border-hairline);
  }

  .today-marker {
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .special-hours {
    color: var(--color-text-muted);
  }

  .operational-status {
    border: var(--border-strong);
    background: var(--color-surface-subtle);
  }

  .operational-status.open {
    background: var(--color-surface-brand);
    color: var(--color-on-brand);
  }

  .operational-status.soon {
    background: var(--color-surface-accent);
  }

  @media (max-width: 32rem) {
    .weekly-hours > div {
      grid-template-columns: 1fr;
      gap: var(--space-2);
    }

    dd {
      justify-content: flex-start;
      text-align: left;
    }
  }
</style>
