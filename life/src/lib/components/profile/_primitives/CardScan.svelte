<!-- @component One card's full scan with its name under it, and its subname when the name alone doesn't tell it apart. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Card } from '@5argon/arkham-kohaku';
	import { CardScanFullSmall } from '@5argon/arkham-life-ui';
	import { tellingSubname } from '$lib/campaign/decks/card-views';

	let {
		card,
		width = 120,
		dim = false,
		children
	}: {
		card: Card;
		/** Scan width in px. */
		width?: number;
		/** Grey the scan out. */
		dim?: boolean;
		/** Goes under the name. */
		children?: Snippet;
	} = $props();
</script>

<div class="flex flex-col items-center" style="width: {width}px;">
	<CardScanFullSmall {card} showCardName hideQuantity greyedOutQuantity={dim ? 1 : 0} />
	{#if tellingSubname(card)}
		<span class="text-primary-500 text-center text-[10px]">{tellingSubname(card)}</span>
	{/if}
	{@render children?.()}
</div>
