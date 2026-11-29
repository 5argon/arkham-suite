<!-- @component Charisma and Relic Hunter: lifetime use, insight rows, and the decks with the most allies / accessories. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import {
		charismaRelicCards,
		insightRows,
		spotlightCopies,
		type InsightRowDef
	} from '$lib/campaign/utils/card-filters';
	import type { DeckTopEntry, InsightDeck } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';
	import CardSpotlightView from '../CardSpotlightView.svelte';
	import DeckTopTable from '../DeckTopTable.svelte';

	let {
		cardUsage,
		insightDecks,
		lists,
		charismaTopDecks,
		relicTopDecks
	}: {
		cardUsage: Record<CardCode, number>;
		insightDecks: InsightDeck[];
		/** Decklists the rows are a share of. */
		lists: number;
		/** The decks with the most allies, most first. */
		charismaTopDecks: DeckTopEntry[];
		/** The decks with the most accessories, most first. */
		relicTopDecks: DeckTopEntry[];
	} = $props();

	const spotlights = charismaRelicCards();
	const [charisma, relic] = ['Charisma', 'Relic Hunter'].map((name) => ({
		name,
		spotlight: spotlights.find((s) => s.name === name)
	}));

	const copies = (s: typeof charisma, count: number): InsightRowDef => ({
		label: () =>
			count > 1
				? m.cards_insight_used_copies({ count, name: s.name })
				: m.cards_insight_used({ name: s.name }),
		pred: (d) => spotlightCopies(d, s.spotlight) >= count
	});

	// Every deck can take these neutral permanents, so each row is a share of all decklists.
	const rows = $derived(
		insightRows(
			[copies(charisma, 1), copies(relic, 1), copies(charisma, 2), copies(relic, 2)],
			insightDecks,
			lists
		)
	);
</script>

<CardSpotlightView {spotlights} {cardUsage} {rows}>
	<DeckTopTable
		title={m.cards_core_charisma_top()}
		rows={charismaTopDecks}
		countLabel={charisma.name}
		itemsLabel={m.cards_core_col_allies()}
	/>
	<DeckTopTable
		title={m.cards_core_relic_top()}
		rows={relicTopDecks}
		countLabel={relic.name}
		itemsLabel={m.cards_core_col_accessories()}
	/>
</CardSpotlightView>
