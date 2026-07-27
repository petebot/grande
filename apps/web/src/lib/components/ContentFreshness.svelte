<script lang="ts">
  import type { ContentSource, IsoDateTime } from '@grande/content'

  let {
    contentSource,
    generatedAt,
  }: {
    contentSource: ContentSource
    generatedAt: IsoDateTime
  } = $props()

  function formattedTimestamp(value: IsoDateTime): string {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
      day: 'numeric',
      hour: 'numeric',
      hour12: true,
      minute: '2-digit',
      month: 'short',
      timeZone: 'America/New_York',
      year: 'numeric',
    }).formatToParts(new Date(value))
    const part = (type: Intl.DateTimeFormatPartTypes): string =>
      parts.find((candidate) => candidate.type === type)?.value ?? ''

    return `${part('month')} ${part('day')}, ${part('year')} at ${part('hour')}:${part('minute')} ${part('dayPeriod')}`
  }

  const savedAt = $derived(formattedTimestamp(generatedAt))
</script>

{#if contentSource !== 'live'}
  <p class="freshness" data-testid="content-freshness" role="status">
    Showing the most recently saved information while the live service reconnects.
    <span>Saved {savedAt} Eastern.</span>
  </p>
{/if}

<style>
  .freshness {
    margin: 0;
    padding: 0.7rem 0.8rem;
    border: var(--border-hairline);
    border-radius: var(--radius-small);
    background: var(--color-surface-subtle);
    font-size: var(--font-size-small);
    line-height: 1.4;
  }

  span {
    display: block;
  }
</style>
