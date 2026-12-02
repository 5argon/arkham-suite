<!-- @component Cards one per line with a trailing figure each, a footnote under them, or a line when there are none. With `decksRunning`, a figure opens the decks behind it. -->
<script lang="ts" module>
	export interface CardFigure {
		code: string;
		/** The trailing figure: "3 decks", "62%". */
		text: string;
		/** A muted figure after it: "12/20". */
		sub?: string;
	}
</script>

<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import CardDeckCount from './CardDeckCount.svelte';
	import DecksModal from './DecksModal.svelte';
	import { DecksModalState } from './decks-modal.svelte';
	import CardLineList from './CardLineList.svelte';
	import { COUNT_MUTED } from './tones';
	import WidgetEmpty from './WidgetEmpty.svelte';
	import WidgetNote from './WidgetNote.svelte';

	let {
		items,
		empty,
		note,
		decksRunning
	}: {
		items: CardFigure[];
		empty: string;
		/** Shown under the list when it has rows. */
		note?: string;
		/** The decks behind a card's figure. */
		decksRunning?: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
</script>

{#if items.length}
	<CardLineList {items} align="right" key={(item) => item.code}>
		{#snippet trailing(item)}
			{#if decksRunning}
				<CardDeckCount code={item.code} text={item.text} {modal} {decksRunning} />
			{:else}
				<span class="{COUNT_MUTED} font-semibold">
					{item.text}
					{#if item.sub}<span class="font-normal opacity-70">{item.sub}</span>{/if}
				</span>
			{/if}
		{/snippet}
	</CardLineList>
	{#if note}<WidgetNote>{note}</WidgetNote>{/if}
	{#if decksRunning}<DecksModal {modal} />{/if}
{:else}
	<WidgetEmpty>{empty}</WidgetEmpty>
{/if}
