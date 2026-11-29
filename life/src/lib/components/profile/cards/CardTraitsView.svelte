<!-- @component The traits the decks leaned on: how often a card of each trait was included. -->
<script lang="ts">
	import type { traitUsage } from '$lib/campaign/decks/card-views';
	import { BarList, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		traits,
		tone = null
	}: {
		traits: ReturnType<typeof traitUsage>;
		/** A card class whose colour fills the bars. */
		tone?: string | null;
	} = $props();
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
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
