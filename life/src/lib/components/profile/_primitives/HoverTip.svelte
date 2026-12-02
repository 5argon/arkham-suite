<!-- @component The body of a shared HoverTipState tooltip: a card line, or text; `markup` renders Arkham glyphs. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import { CardLine, HoverTooltip } from '@5argon/arkham-life-ui';
	import type { HoverTipState } from './hover-tip.svelte';

	let { tip, markup = false }: { tip: HoverTipState; markup?: boolean } = $props();
</script>

{#snippet text(s: string)}{#if markup}{@html safeMarkup(s)}{:else}{s}{/if}{/snippet}

<HoverTooltip visible={tip.visible} referenceElement={tip.ref}>
	{#if tip.card}
		<span class="block py-1 text-xs text-neutral-900 dark:text-neutral-100">
			<!-- The hover target shows the card's art already, as the ui's own card tooltips assume. -->
			<CardLine card={tip.card} hideQuantity hideStrip noReserveCardTypeIcon />
			{#each tip.details as line, i (i)}
				<span class="mt-1 block text-neutral-600 dark:text-neutral-300">{line}</span>
			{/each}
		</span>
	{:else}
		<span class="block max-w-xs py-1 text-xs text-neutral-900 dark:text-neutral-100">
			{#if tip.text}
				{@render text(tip.text)}
			{:else}
				{#if tip.title}<span class="font-semibold">{@render text(tip.title)}</span>{/if}
				{#each tip.details as line, i (i)}
					{#if tip.title || i > 0}<br />{/if}
					<span class="text-neutral-600 dark:text-neutral-300">{line}</span>
				{/each}
			{/if}
		</span>
	{/if}
</HoverTooltip>
