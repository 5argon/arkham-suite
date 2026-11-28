<!-- @component One investigator's cards with the share of their decks each was in. -->
<script lang="ts">
	import type { CardCount } from '$lib/profile/profile-types';
	import CardCountList from '$lib/components/profile/cards/CardCountList.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cards,
		decks,
		empty
	}: {
		cards: CardCount[];
		/** The investigator's decks. */
		decks: number;
		empty: string;
	} = $props();
</script>

<CardCountList items={cards} {empty}>
	{#snippet figure(c)}
		{m.cards_of_decks({ count: c.decks, total: decks })}
	{/snippet}
</CardCountList>
