<!-- @component A row of CardSquare with their counts on them, greyed out at zero. Hovering one shows its card line and a line under it; with `decksRunning`, clicking one opens its decks. -->
<script lang="ts" module>
	export interface CardSquareItem {
		code: string;
		count: number;
		/** Under the card line on hover. */
		detail?: string;
	}
</script>

<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import DecksModal from './DecksModal.svelte';
	import { cardDecksContent, DecksModalState } from './decks-modal.svelte';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import TipCardSquare from './TipCardSquare.svelte';

	let {
		items,
		decksRunning
	}: {
		items: CardSquareItem[];
		/** The decks behind a card's count. */
		decksRunning?: (code: CardCode) => CountedDecks;
	} = $props();

	const shown = $derived(
		items.flatMap((item) => {
			const card = cardByCode(item.code);
			return card ? [{ item, card }] : [];
		})
	);
	const tip = new HoverTipState();
	const modal = new DecksModalState();

	function action({ code, count }: CardSquareItem) {
		if (!decksRunning || !count) return undefined;
		return () => {
			tip.hide();
			modal.open(cardDecksContent(code, decksRunning(code)));
		};
	}
</script>

<div class="flex flex-wrap gap-1.5">
	{#each shown as { item, card } (item.code)}
		<TipCardSquare
			{card}
			{tip}
			detail={item.detail}
			count={item.count}
			greyedOut={!item.count}
			onclick={action(item)}
		/>
	{/each}
</div>

<HoverTip {tip} />
{#if decksRunning}<DecksModal {modal} />{/if}
