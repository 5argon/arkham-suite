<!-- @component Cards one per line with a trailing figure each, a footnote under them, or a line when there are none. -->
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
	import CardLineList from './CardLineList.svelte';
	import { COUNT_MUTED } from './tones';
	import WidgetEmpty from './WidgetEmpty.svelte';
	import WidgetNote from './WidgetNote.svelte';

	let {
		items,
		empty,
		note
	}: {
		items: CardFigure[];
		empty: string;
		/** Shown under the list when it has rows. */
		note?: string;
	} = $props();
</script>

{#if items.length}
	<CardLineList {items} align="right" key={(item) => item.code}>
		{#snippet trailing(item)}
			<span class="{COUNT_MUTED} font-semibold">
				{item.text}
				{#if item.sub}<span class="font-normal opacity-70">{item.sub}</span>{/if}
			</span>
		{/snippet}
	</CardLineList>
	{#if note}<WidgetNote>{note}</WidgetNote>{/if}
{:else}
	<WidgetEmpty>{empty}</WidgetEmpty>
{/if}
