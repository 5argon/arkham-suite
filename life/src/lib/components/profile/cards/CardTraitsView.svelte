<!-- @component The traits the decks leaned on: how often a card of each trait was included. -->
<script lang="ts">
	import { traitUsage, type CardRank } from '$lib/campaign/decks/card-views';
	import { BarList, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		ranks,
		count = 12,
		tone = null
	}: { ranks: CardRank[]; count?: number; tone?: string | null } = $props();

	const traits = $derived(traitUsage(ranks, count));
</script>

{#if traits.length}
	<BarList
		rows={traits.map((t) => ({
			id: t.trait,
			label: t.trait,
			value: t.decks,
			tone,
			detail: m.cards_traits_detail({ decks: t.decks, cards: t.cards })
		}))}
	/>
	<WidgetNote>{m.cards_traits_note()}</WidgetNote>
{:else}
	<WidgetEmpty>{m.cards_none_run()}</WidgetEmpty>
{/if}
