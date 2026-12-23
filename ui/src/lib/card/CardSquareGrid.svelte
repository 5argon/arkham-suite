<!--
@component
CSS flex of square card images with hover tooltips, with optional grouping.
-->
<script lang="ts">
	import CardSquare from './CardSquare.svelte';
	import CardSquareCount from './CardSquareCount.svelte';
	import CardLineHoverTooltip from './CardLineHoverTooltip.svelte';
	import CardMagnifiedModal from './CardMagnifiedModal.svelte';
	import CardGroups from './CardGroups.svelte';
	import type { CardItem, RecursivelyGroupedCardItem } from './card-item.js';
	import { flattenGroups, getCardItemKey } from './card-item.js';
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { Card, Product } from '@5argon/arkham-kohaku';
	import BorderedContainer from '../container/BorderedContainer.svelte';
	import { createTooltipState } from '../tooltip/tooltip-state.svelte.js';
	import type { Snippet } from 'svelte';
	import clsx from 'clsx';

	interface Prop {
		groups: RecursivelyGroupedCardItem[];
		showQuantity?: boolean;
		onClick?: (card: Card, item: CardItem) => void;
		/**
		 * What clicking a card does instead of magnifying it, null for nothing.
		 */
		cardAction?: (item: CardItem) => (() => void) | null;
		/**
		 * Makes each card a link, instead of something to click on.
		 */
		cardHref?: (item: CardItem) => string;
		/**
		 * Called when a card link is pressed, before it goes anywhere, so it can go another way.
		 */
		onLinkClick?: (event: MouseEvent, item: CardItem) => void;
		/**
		 * Marks each card link for a `CardLinkArea` around this, which shows the card and its text when it is
		 * pointed at, in place of this grid's own hover.
		 */
		cardLinks?: boolean;
		/**
		 * Marks the card of the page they're on.
		 */
		isCurrent?: (item: CardItem) => boolean;
		/**
		 * Shown under each card.
		 */
		cardFooter?: Snippet<[CardItem]>;
		/**
		 * Shown beside a card's magnified picture, such as its text.
		 */
		magnifiedAside?: Snippet<[Card]>;
		/** Overlay each card's `iconCount` as a small badge (e.g. a usage count). */
		showIconCount?: boolean;
		/**
		 * The groups flow on as one, with a thin bar where each next one starts, instead of a heading and
		 * a box each. Product groups all have a bar, the first one too, and with `showIconCount` the
		 * product's icon beside it.
		 */
		groupBars?: boolean;
		/** Joins the classes of the box the cards share with `groupBars`. */
		boxClass?: string;
	}

	const {
		groups,
		showQuantity,
		onClick,
		cardAction,
		cardHref,
		onLinkClick,
		cardLinks = false,
		isCurrent,
		cardFooter,
		magnifiedAside,
		showIconCount,
		groupBars = false,
		boxClass = ''
	}: Prop = $props();
	const tooltip = createTooltipState<{ card: Card; quantity: number }>();
	let magnified = $state<Card | null>(null);

	const flow = $derived(
		groupBars
			? groups
					.map((group) => ({ product: group.product, cards: flattenGroups([group]) }))
					.filter(({ cards }) => cards.length > 0)
					.flatMap(({ product, cards }, g) =>
						cards.map((item, i) => ({
							item,
							starts: i === 0 && (g > 0 || product !== undefined),
							product: i === 0 ? product : undefined
						}))
					)
			: []
	);
	const hasBars = $derived(flow.some(({ starts }) => starts));

	function handleCardClick(card: Card, item: CardItem) {
		if (onClick) {
			onClick(card, item);
		} else if (cardAction) {
			cardAction(item)?.();
		} else {
			magnified = card;
		}
	}
</script>

{#snippet cardSquare(item: CardItem)}
	<CardSquare
		card={item.card}
		greyedOut={item.greyedOutQuantity !== undefined && item.greyedOutQuantity >= item.quantity}
	/>
{/snippet}

{#snippet cardRender(item: CardItem, starts: boolean = false, product?: Product)}
	<div class={clsx('relative', showIconCount && 'flex flex-col items-center')}>
		{#if starts}
			<span
				aria-hidden="true"
				class="bg-primary-400 dark:bg-primary-500 absolute inset-y-0 -left-[5px] w-0.5 rounded-full"
			></span>
		{/if}
		{#if cardHref}
			{@const current = isCurrent?.(item) ?? false}
			<a
				href={cardHref(item)}
				aria-current={current ? 'page' : undefined}
				onclick={(e) => onLinkClick?.(e, item)}
				onmouseenter={cardLinks
					? undefined
					: (e) => tooltip.show({ card: item.card, quantity: item.quantity }, e)}
				onmouseleave={cardLinks ? undefined : tooltip.hide}
				class={clsx(
					'block cursor-pointer hover:brightness-120',
					cardLinks && 'card-link',
					current && 'outline-primary-600 dark:outline-primary-300 outline-2 outline-offset-1'
				)}
				data-card-code={cardLinks ? item.card.code : undefined}
			>
				{@render cardSquare(item)}
			</a>
		{:else if !onClick && cardAction && !cardAction(item)}
			<div
				role="presentation"
				onmouseenter={(e) => tooltip.show({ card: item.card, quantity: item.quantity }, e)}
				onmouseleave={tooltip.hide}
			>
				{@render cardSquare(item)}
			</div>
		{:else}
			<div
				role="button"
				tabindex="0"
				onmouseenter={(e) => tooltip.show({ card: item.card, quantity: item.quantity }, e)}
				onmouseleave={tooltip.hide}
				onclick={() => handleCardClick(item.card, item)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						handleCardClick(item.card, item);
					}
				}}
				class="cursor-pointer hover:brightness-120"
			>
				{@render cardSquare(item)}
			</div>
		{/if}
		{#if showIconCount}
			<CardSquareCount count={item.iconCount ?? null} />
			{#if product}
				<span
					class="text-primary-600 dark:text-primary-300 absolute bottom-0 left-0 flex h-4 items-center text-xs leading-none"
				>
					<ProductIcon {product} />
				</span>
			{/if}
		{/if}
		{#if cardFooter}
			<div class="flex min-h-4 w-0 min-w-full justify-center">
				{@render cardFooter(item)}
			</div>
		{/if}
	</div>
{/snippet}

{#if groupBars}
	<BorderedContainer class={boxClass}>
		<div
			class="flex flex-wrap gap-y-1 {hasBars ? 'gap-x-2' : 'gap-x-1'}{showIconCount
				? ' -mb-2 lg:-mb-4'
				: ''}"
		>
			{#each flow as { item, starts, product } (getCardItemKey(item))}
				{@render cardRender(item, starts, product)}
			{/each}
		</div>
	</BorderedContainer>
{:else}
	<div class="space-y-4">
		<CardGroups
			{groups}
			cardKey={getCardItemKey}
			rowClass="flex flex-wrap gap-1{showIconCount ? ' -mb-2 lg:-mb-4' : ''}"
		>
			{#snippet card(item)}
				{@render cardRender(item)}
			{/snippet}
		</CardGroups>
	</div>
{/if}

<CardLineHoverTooltip
	card={tooltip.data?.card}
	quantity={showQuantity ? tooltip.data?.quantity : undefined}
	visible={tooltip.visible}
	referenceElement={tooltip.referenceElement}
/>

<CardMagnifiedModal
	card={magnified}
	isShowing={magnified !== null}
	onClose={() => (magnified = null)}
	aside={magnifiedAside}
/>
