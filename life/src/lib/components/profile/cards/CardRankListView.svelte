<!-- @component A ranking of cards as lines: the most bought with XP, the most cut, or the most picked when available. -->
<script lang="ts">
	import {
		pickRate,
		pickRateFloor,
		topBy,
		topPickRates,
		type CardRank
	} from '$lib/campaign/decks/card-views';
	import { WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import CardCountList from './CardCountList.svelte';

	let {
		ranks,
		mode,
		count = 10,
		lists
	}: {
		ranks: CardRank[];
		mode: 'bought' | 'cut' | 'pick';
		count?: number;
		/** Decklists behind the ranking. */
		lists: number;
	} = $props();

	const floor = $derived(pickRateFloor(lists));
	const top = $derived(
		mode === 'bought'
			? topBy(ranks, (r) => r.stat.bought, count)
			: mode === 'cut'
				? topBy(ranks, (r) => r.stat.cut, count)
				: topPickRates(ranks, floor, count)
	);
	const items = $derived(top.map((r) => ({ code: r.card.code, rank: r })));
	const EMPTY = {
		bought: m.cards_purchases_empty,
		cut: m.cards_cuts_empty,
		pick: m.cards_pick_rate_empty
	};
</script>

<CardCountList {items} empty={EMPTY[mode]()}>
	{#snippet figure(item)}
		{@const s = item.rank.stat}
		{#if mode === 'bought'}
			{m.cards_decks({ count: s.bought })}
		{:else if mode === 'cut'}
			{m.cards_of_decks({ count: s.cut, total: s.decks })}
		{:else}
			{Math.round(pickRate(item.rank) * 100)}%
			<span class="font-normal opacity-70">{s.decks}/{s.eligible}</span>
		{/if}
	{/snippet}
</CardCountList>
{#if items.length}
	<WidgetNote>
		{#if mode === 'bought'}{m.cards_purchases_note()}
		{:else if mode === 'cut'}{m.cards_cuts_note()}
		{:else}{m.cards_pick_rate_note({ count: floor })}{/if}
	</WidgetNote>
{/if}
