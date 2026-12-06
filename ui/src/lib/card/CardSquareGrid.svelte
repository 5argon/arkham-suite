<!--
@component
CSS flex of square card images with hover tooltips, with optional grouping.
-->
<script lang="ts">
	import CardSquare from './CardSquare.svelte';
	import CardSquareCount from './CardSquareCount.svelte';
	import CardLineHoverTooltip from './CardLineHoverTooltip.svelte';
	import CardMagnifiedModal from './CardMagnifiedModal.svelte';
	import GroupingRender from './GroupingRender.svelte';
	import type { CardItem, RecursivelyGroupedCardItem } from './card-item.js';
	import { noMoreGroup, getCardItemKey } from './card-item.js';
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { Card, LocalizationResolver, Product } from '@5argon/arkham-kohaku';
	import { BorderedContainer } from '../container/index.js';
	import { createTooltipState } from '../utility/tooltip-state.svelte.js';
	import type { Snippet } from 'svelte';
	import clsx from 'clsx';

	interface Prop {
		groups: RecursivelyGroupedCardItem[];
		showQuantity?: boolean;
		localizationResolver?: LocalizationResolver;
		languageCode?: string;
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
		localizationResolver,
		languageCode,
		onClick,
		cardAction,
		cardHref,
		onLinkClick,
		isCurrent,
		cardFooter,
		magnifiedAside,
		showIconCount,
		groupBars = false,
		boxClass = ''
	}: Prop = $props();
	const tooltip = createTooltipState<{ card: Card; quantity: number }>();
	let magnifiedCard = $state<Card | null>(null);
	let isModalShowing = $state(false);

	const cardsOf = (group: RecursivelyGroupedCardItem): CardItem[] =>
		group.items.flatMap((item) => (noMoreGroup(item) ? [item] : cardsOf(item)));
	/** Every card in order, told whether a bar goes before it, and of which product. */
	const flow = $derived(
		groupBars
			? groups
					.map((group) => ({ product: group.product, cards: cardsOf(group) }))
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
			magnifiedCard = card;
			isModalShowing = true;
		}
	}

	function handleModalClose(): void {
		isModalShowing = false;
		magnifiedCard = null;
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
			<!-- In the gap before the card, so cards line up with or without it. -->
			<span
				aria-hidden="true"
				class="bg-primary-400 dark:bg-primary-500 absolute inset-y-0 -left-[5px] w-0.5 rounded-full"
			></span>
		{/if}
		{#if cardHref}
			{@const current = isCurrent?.(item) ?? false}
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href={cardHref(item)}
				aria-current={current ? 'page' : undefined}
				onclick={(e) => onLinkClick?.(e, item)}
				onmouseenter={(e) => tooltip.show({ card: item.card, quantity: item.quantity }, e)}
				onmouseleave={tooltip.hide}
				class={clsx(
					'block cursor-pointer hover:brightness-120',
					current && 'outline-primary-600 dark:outline-primary-300 outline-2 outline-offset-1'
				)}
			>
				{@render cardSquare(item)}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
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
				<!-- In the empty half of the count's row, beside the bar. -->
				<span
					class="text-primary-600 dark:text-primary-300 absolute bottom-0 left-0 flex h-4 items-center text-xs leading-none"
				>
					<ProductIcon {product} />
				</span>
			{/if}
		{/if}
		{#if cardFooter}
			<!-- Takes the square's width without adding to it, so a long footer wraps instead of
			 stretching the square. -->
			<div class="flex min-h-4 w-0 min-w-full justify-center">
				{@render cardFooter(item)}
			</div>
		{/if}
	</div>
{/snippet}

{#snippet renderNestedGroupsAndCards(group: RecursivelyGroupedCardItem, layer: number)}
	{@const nestedGroups = group.items.filter((item) => !noMoreGroup(item))}
	{#each group.items as item, i (noMoreGroup(item) ? getCardItemKey(item) : i)}
		{#if noMoreGroup(item)}
			<!-- Cards are collected and rendered together after nested groups -->
		{:else}
			{@const groupIdx = nestedGroups.indexOf(item)}
			<div class="w-full">
				{@render renderGroup(item, layer, group.items.length === 1, groupIdx)}
			</div>
		{/if}
	{/each}
	<div class="flex flex-wrap gap-1{showIconCount ? ' -mb-2 lg:-mb-4' : ''}">
		{#each group.items as item, i (noMoreGroup(item) ? getCardItemKey(item) : i)}
			{#if noMoreGroup(item)}
				{@render cardRender(item)}
			{/if}
		{/each}
	</div>
{/snippet}

{#snippet renderGroup(
	group: RecursivelyGroupedCardItem,
	layer: number,
	onlyGroup: boolean,
	groupIdx: number = 0
)}
	{#if layer === 0}
		{#if group.name.length > 0}
			<GroupingRender {group} animationDelayIndex={layer} small={false} />
		{/if}
		<BorderedContainer>
			{@render renderNestedGroupsAndCards(group, 1)}
		</BorderedContainer>
	{:else}
		<div>
			{#if layer > 0 && layer < 2 && !onlyGroup}
				<GroupingRender {group} animationDelayIndex={layer} small={true} />
			{/if}
			{#if layer >= 2 && groupIdx > 0}
				<div style="height: 12px"></div>
			{/if}
			<div style={layer >= 2 ? 'padding-left: 4px; padding-right: 4px;' : ''}>
				{#each group.items as item, i (noMoreGroup(item) ? getCardItemKey(item) : i)}
					{#if noMoreGroup(item)}
						<!-- Cards are collected and rendered together after nested groups -->
					{:else}
						{@const nestedGroups = group.items.filter((it) => !noMoreGroup(it))}
						{@const groupIdx = nestedGroups.indexOf(item)}
						{@render renderGroup(item, layer + 1, group.items.length === 1, groupIdx)}
					{/if}
				{/each}
				<div class="flex flex-wrap gap-1{showIconCount ? ' -mb-2 lg:-mb-4' : ''}">
					{#each group.items as item, i (noMoreGroup(item) ? getCardItemKey(item) : i)}
						{#if noMoreGroup(item)}
							{@render cardRender(item)}
						{/if}
					{/each}
				</div>
			</div>
		</div>
	{/if}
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
		{#each groups as group, groupIndex (group.name + groupIndex)}
			{@render renderGroup(group, 0, groups.length === 1)}
		{/each}
	</div>
{/if}

<CardLineHoverTooltip
	card={tooltip.data?.card}
	quantity={showQuantity ? tooltip.data?.quantity : undefined}
	{localizationResolver}
	{languageCode}
	visible={tooltip.visible}
	referenceElement={tooltip.referenceElement}
/>

<CardMagnifiedModal
	card={magnifiedCard}
	isShowing={isModalShowing}
	onClose={handleModalClose}
	{languageCode}
	aside={magnifiedAside}
/>
