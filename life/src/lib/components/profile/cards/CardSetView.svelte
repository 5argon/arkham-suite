<!-- @component A set of cards lit by use: as card scans with a count under each while they fit in two rows at the widget's width, else as an icon grid (`CardUtilizationView` with `scanRows`), so widgets side by side follow one rule. A count opens its decks. -->
<script lang="ts">
	import type { CardItem } from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import CardUtilizationView from './CardUtilizationView.svelte';

	let {
		items,
		played,
		decksRunning
	}: {
		items: CardItem[];
		/** How many of them a deck ever ran. */
		played: number;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();
</script>

<CardUtilizationView {items} {played} {decksRunning} scanRows={2} />
