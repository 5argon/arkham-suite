<!--
@component
CSS flex of vertical cards, with optional grouping.
-->
<script lang="ts">
	import CardScanFullSmall from './CardScanFullSmall.svelte';
	import CardMagnifiedModal from './CardMagnifiedModal.svelte';
	import CardGroups from './CardGroups.svelte';
	import { fade } from 'svelte/transition';
	import type { CardItem, RecursivelyGroupedCardItem } from './card-item.js';
	import { flattenGroups, getCardItemKey } from './card-item.js';
	import type { Card } from '@5argon/arkham-kohaku';
	import type { Snippet } from 'svelte';

	interface Prop {
		groups: RecursivelyGroupedCardItem[];

		/**
		 * Card title is not very readable at this size.
		 */
		showCardName?: boolean;
		onClick?: (card: Card, item: CardItem) => void;
		/**
		 * Makes each card a link, instead of something to click on.
		 */
		cardHref?: (item: CardItem) => string;
		/**
		 * Marks each card link for a `CardLinkArea` around this, which shows the card and its text when it is
		 * pointed at.
		 */
		cardLinks?: boolean;
		/**
		 * Shown under each card's name.
		 */
		cardFooter?: Snippet<[CardItem]>;
		/**
		 * Shown beside a card's magnified picture, such as its text.
		 */
		magnifiedAside?: Snippet<[Card]>;
		hideQuantity?: boolean;
		/** Overlay each card's `iconCount` as a small badge (e.g. a usage count). */
		showIconCount?: boolean;
	}

	const {
		groups,
		showCardName,
		onClick,
		cardHref,
		cardLinks = false,
		cardFooter,
		magnifiedAside,
		hideQuantity,
		showIconCount
	}: Prop = $props();
	let magnified = $state<Card | null>(null);

	const allCards = $derived(flattenGroups(groups));
	const maxQuantity = $derived(Math.max(...allCards.map((c) => c.quantity ?? 1)));

	const cardKey = (item: CardItem): string => getCardItemKey(item, true);
	const fadeOrder = $derived(new Map(allCards.map((item, i) => [cardKey(item), i])));

	function handleCardClick(card: Card, item: CardItem) {
		if (onClick) {
			onClick(card, item);
		} else {
			magnified = card;
		}
	}
</script>

{#snippet cardScan(item: CardItem)}
	{#snippet footer()}
		{@render cardFooter?.(item)}
	{/snippet}
	<CardScanFullSmall
		card={item.card}
		{showCardName}
		quantity={item.quantity}
		{maxQuantity}
		greyedOutQuantity={item.greyedOutQuantity}
		owner={item.owner}
		labels={item.labels}
		metaDisplay={item.metaDisplay}
		{hideQuantity}
		footer={cardFooter ? footer : undefined}
	/>
{/snippet}

{#snippet cardRender(item: CardItem, animIndex: number)}
	<div class="relative" in:fade={{ duration: 80, delay: animIndex * 20 }}>
		{#if cardHref}
			<a
				href={cardHref(item)}
				class={[
					'block cursor-pointer transition-all hover:brightness-110',
					cardLinks && 'card-link'
				]}
				data-card-code={cardLinks ? item.card.code : undefined}
			>
				{@render cardScan(item)}
			</a>
		{:else}
			<div
				role="button"
				tabindex="0"
				onclick={() => handleCardClick(item.card, item)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						handleCardClick(item.card, item);
					}
				}}
				class="cursor-pointer transition-all hover:brightness-110"
			>
				{@render cardScan(item)}
			</div>
		{/if}
		{#if showIconCount && (item.iconCount ?? 0) > 0}
			<span
				class="bg-primary-100/90 dark:bg-primary-900/90 text-primary-700 dark:text-primary-200 pointer-events-none absolute top-1 right-1 min-w-[1.25rem] rounded px-1 text-center text-xs leading-5 font-bold tabular-nums"
			>
				{item.iconCount}
			</span>
		{/if}
	</div>
{/snippet}

<div>
	<CardGroups {groups} {cardKey} rowClass="flex flex-wrap gap-2">
		{#snippet card(item)}
			{@render cardRender(item, fadeOrder.get(cardKey(item)) ?? 0)}
		{/snippet}
	</CardGroups>
</div>

<CardMagnifiedModal
	card={magnified}
	isShowing={magnified !== null}
	onClose={() => (magnified = null)}
	aside={magnifiedAside}
/>
