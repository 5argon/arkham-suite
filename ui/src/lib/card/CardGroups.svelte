<!--
@component
Grouped cards, each outer group in a box under its heading. Groups inside a group come before its own
cards. How a card looks is up to `card`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	import BorderedContainer from '../container/BorderedContainer.svelte';
	import { noMoreGroup, type CardItem, type RecursivelyGroupedCardItem } from './card-item.js';
	import GroupingRender from './GroupingRender.svelte';

	interface Prop {
		groups: RecursivelyGroupedCardItem[];
		card: Snippet<[CardItem]>;
		/** Tells the cards of a group apart. */
		cardKey: (item: CardItem) => string;
		/** The classes of each row of cards, such as the gap between them. */
		rowClass: string;
	}
	const { groups, card, cardKey, rowClass }: Prop = $props();

	const cardsIn = (group: RecursivelyGroupedCardItem): CardItem[] =>
		group.items.filter(noMoreGroup);
	const groupsIn = (group: RecursivelyGroupedCardItem): RecursivelyGroupedCardItem[] =>
		group.items.flatMap((item) => (noMoreGroup(item) ? [] : [item]));
</script>

{#snippet content(group: RecursivelyGroupedCardItem, layer: number)}
	{@const cards = cardsIn(group)}
	{#each groupsIn(group) as inner, i (inner.name + i)}
		<div>
			{#if layer === 1 && group.items.length > 1}
				<GroupingRender group={inner} animationDelayIndex={layer} small />
			{/if}
			{#if layer >= 2 && i > 0}
				<div style="height: 12px"></div>
			{/if}
			<div style={layer >= 2 ? 'padding-left: 4px; padding-right: 4px;' : ''}>
				{@render content(inner, layer + 1)}
			</div>
		</div>
	{/each}
	{#if cards.length > 0}
		<div class={rowClass}>
			{#each cards as item (cardKey(item))}
				{@render card(item)}
			{/each}
		</div>
	{/if}
{/snippet}

{#each groups as group, i (group.name + i)}
	{#if group.name.length > 0}
		<GroupingRender {group} animationDelayIndex={0} small={false} />
	{/if}
	<BorderedContainer>
		{@render content(group, 1)}
	</BorderedContainer>
{/each}
