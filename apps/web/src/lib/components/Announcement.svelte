<script lang="ts">
  import { resolve } from '$app/paths'
  import { onMount } from 'svelte'

  import type { PublicAnnouncement } from '$lib/public-page'

  const MAX_REFRESH_DELAY_MS = 5 * 60 * 1_000

  let {
    announcement,
    serverNow,
  }: {
    announcement: PublicAnnouncement
    serverNow: string
  } = $props()

  function isVisibleAt(now: number): boolean {
    const startsAt = Date.parse(announcement.startsAt)
    const endsAt = announcement.endsAt ? Date.parse(announcement.endsAt) : undefined

    return startsAt <= now && (endsAt === undefined || endsAt > now)
  }

  let clientVisibility = $state<boolean | undefined>()
  let dismissed = $state(false)
  const isVisible = $derived(clientVisibility ?? isVisibleAt(Date.parse(serverNow)))

  onMount(() => {
    let refreshTimer: number | undefined

    function scheduleRefresh(): void {
      const now = Date.now()
      clientVisibility = isVisibleAt(now)
      const nextBoundary = [Date.parse(announcement.startsAt), announcement.endsAt]
        .filter((value): value is number | string => value !== undefined)
        .map((value) => (typeof value === 'number' ? value : Date.parse(value)))
        .filter((value) => value > now)
        .sort((left, right) => left - right)[0]
      const delay = nextBoundary
        ? Math.min(MAX_REFRESH_DELAY_MS, nextBoundary - now)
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
  })

  const hasExternalAction = $derived(
    announcement.action ? /^[a-z][a-z\d+.-]*:/i.test(announcement.action.url) : false,
  )
</script>

{#if isVisible && !dismissed}
  <aside
    class:urgent={announcement.kind === 'closure' || announcement.kind === 'service-change'}
    data-testid="announcement-toast"
  >
    <div class="content">
      <h2>{announcement.title}</h2>
      <p>{announcement.message}</p>
    </div>
    {#if announcement.action}
      {#if hasExternalAction}
        <a href={announcement.action.url} rel="external">{announcement.action.label}</a>
      {:else}
        <!-- CMS-authored internal links cannot be part of SvelteKit's generated route union. -->
        <a href={resolve(announcement.action.url as '/')}>{announcement.action.label}</a>
      {/if}
    {/if}
    <button
      aria-label={`Dismiss ${announcement.title}`}
      class="dismiss"
      onclick={() => (dismissed = true)}
      type="button"
    >
      <span aria-hidden="true">×</span>
    </button>
  </aside>
{/if}

<style>
  aside {
    position: relative;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) calc(var(--target-minimum) + var(--space-4)) var(--space-4)
      var(--space-4);
    border: var(--border-strong);
    border-left-width: var(--space-2);
    border-radius: var(--radius-medium);
    background: var(--color-surface-subtle);
    box-shadow: var(--shadow-sheet);
  }

  aside.urgent {
    border-left-color: var(--color-notice-urgent);
  }

  h2,
  p {
    margin: 0;
  }

  .content {
    min-width: 0;
  }

  h2 {
    font-family: var(--font-family-display);
    font-size: var(--font-size-heading-small);
  }

  p {
    margin-top: 0.2rem;
  }

  a {
    flex: none;
    color: currentColor;
    font-weight: 800;
  }

  .dismiss {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
    display: grid;
    width: var(--target-minimum);
    min-width: var(--target-minimum);
    height: var(--target-minimum);
    padding: 0;
    border: 0;
    border-radius: var(--radius-small);
    place-items: center;
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
    font-size: var(--font-size-heading-small);
    font-weight: 800;
    line-height: var(--line-height-tight);
    transition: background var(--motion-fast) var(--motion-ease);
  }

  .dismiss:hover {
    background: var(--color-surface-accent);
  }

  .dismiss:active {
    background: var(--color-surface-page);
  }

  @media (max-width: 28rem) {
    aside {
      flex-direction: column;
    }
  }
</style>
