<!--
@component
Fixed size vertical card designed to be in a flex.
-->
<script lang="ts">
	import * as m from '../paraglide/messages.js';
	import { getCardImagePath, getCardBackImagePath } from './image.js';
	import type { Card, DecodedMeta } from '@5argon/arkham-kohaku';
	import { card as cardUtility } from '@5argon/arkham-kohaku';
	import { getCardColorClass } from './coloring.js';
	import clsx from 'clsx';
	import type { Snippet } from 'svelte';
	import LevelPips from './LevelPips.svelte';
	import CardSetInfo from './CardSetInfo.svelte';
	import CardStrip from './CardStrip.svelte';
	import CardLabel, { type CardLabelProp } from './CardLabel.svelte';
	import DeckbuildingChoiceDisplay from './DeckbuildingChoiceDisplay.svelte';

	interface Prop {
		card: Card;
		quantity?: number;

		/**
		 * Reserve height for this many quantity.
		 * To display neatly in a grid therefore, if deck has any card with 3 quantity,
		 * all cards in the grid should have max quantity of 3.
		 */
		maxQuantity?: number;

		/**
		 * Card title is not very readable at this size.
		 */
		showCardName?: boolean;

		/**
		 * How many copies should be greyed out. They will appear at the back of the stack.
		 */
		greyedOutQuantity?: number;

		/**
		 * Owner card (typically an investigator) to display below the card name.
		 */
		owner?: Card;

		/**
		 * Labels to display as colored tags below the card name.
		 */
		labels?: CardLabelProp[];

		/**
		 * Metadata for displaying deckbuilding choices (faction/option selection).
		 */
		metaDisplay?: DecodedMeta;

		/**
		 * If true, always show 1 quantity (ignore the quantity prop)
		 */
		hideQuantity?: boolean;

		/**
		 * Below everything else under the card. Needs `showCardName`.
		 */
		footer?: Snippet;
	}

	const {
		card,
		quantity,
		maxQuantity,
		showCardName,
		greyedOutQuantity,
		owner,
		labels,
		metaDisplay,
		hideQuantity,
		footer
	}: Prop = $props();
	const fullSmallImagePath = $derived(getCardImagePath(card.code, 'full-small'));
	const backSmallImagePath = $derived(getCardBackImagePath(card, 'full-small'));
	const textColorClass = $derived(getCardColorClass(card));
	const effectiveQuantity = $derived(hideQuantity ? 1 : (quantity ?? 1));
	const effectiveMaxQuantity = $derived(maxQuantity ?? quantity ?? 1);
	const effectiveGreyedOut = $derived(greyedOutQuantity ?? 0);
	const baseCardStackPadding = 16;

	const limitStackingQuantity = 3;
	const cardStackPadding = $derived(
		effectiveQuantity <= limitStackingQuantity
			? baseCardStackPadding
			: (baseCardStackPadding * (limitStackingQuantity - 1)) / (effectiveQuantity - 1)
	);
	const cardStackMaxPadding = $derived(
		effectiveMaxQuantity <= limitStackingQuantity
			? baseCardStackPadding
			: (baseCardStackPadding * (limitStackingQuantity - 1)) / (effectiveMaxQuantity - 1)
	);
	const inverseIterationCount = $derived.by(() => {
		if (effectiveMaxQuantity > limitStackingQuantity) {
			if (effectiveQuantity <= limitStackingQuantity) {
				return limitStackingQuantity;
			} else {
				return effectiveQuantity;
			}
		} else {
			return effectiveMaxQuantity;
		}
	});

	const isHorizontalCard = $derived(cardUtility.isHorizontalCard(card));

	const cardStackExtraReserve = $derived(cardStackMaxPadding * (effectiveMaxQuantity - 1));
</script>

{#snippet oneCard(shadow: boolean, greyedOut: boolean, notFront: boolean)}
	{#if isHorizontalCard}
		<div class="horizontal-card-container">
			<img
				src={fullSmallImagePath}
				alt={card.name}
				style="transform: translateZ(0);"
				class={clsx(
					notFront && !greyedOut ? 'not-front' : '',
					shadow ? 'cast-shadow' : '',
					greyedOut ? 'brightness-40 grayscale' : '',
					'horizontal-card',
					'shadow'
				)}
			/>
			{#if backSmallImagePath}
				<img
					src={backSmallImagePath}
					alt={m.card_back_alt({ name: card.name })}
					style="transform: translateZ(0);"
					class={clsx(
						notFront && !greyedOut ? 'not-front' : '',
						shadow ? 'cast-shadow' : '',
						greyedOut ? 'brightness-40 grayscale' : '',
						'horizontal-card',
						'shadow'
					)}
				/>
			{/if}
		</div>
	{:else}
		<img
			src={fullSmallImagePath}
			alt={card.name}
			style="transform: translateZ(0);"
			class={clsx(
				notFront && !greyedOut ? 'not-front' : '',
				shadow ? 'cast-shadow' : '',
				greyedOut ? 'brightness-40 grayscale' : '',
				'fixed-size-card',
				'shadow'
			)}
		/>
	{/if}
{/snippet}

<div class="fixed-outer-width">
	<div style="height: calc(var(--scan-height) + {cardStackExtraReserve}px); isolation: isolate;">
		{#each Array(inverseIterationCount) as _, i (i)}
			{@const shadow = i - 1 >= inverseIterationCount - effectiveQuantity}
			{@const renderIndex = i - (inverseIterationCount - effectiveQuantity)}
			{@const greyedOut = renderIndex < effectiveGreyedOut}
			{@const notFront = i < inverseIterationCount - 1}
			<div style="height: {cardStackPadding}px;">
				{#if i >= inverseIterationCount - effectiveQuantity}
					{@render oneCard(shadow, greyedOut, notFront)}
				{/if}
			</div>
		{/each}
	</div>
	{#if showCardName}
		<div
			class={clsx(
				textColorClass,
				'name-below bg-primary-50/50  dark:bg-primary-950/50 mt-1 flex flex-col items-center justify-center gap-0.5 p-1 text-center'
			)}
		>
			<span class="inline">
				<span>{card.name}</span>
				<span class="pips">
					{#if card.xp}
						<LevelPips themed xp={card.xp} />
					{/if}
				</span>
				<span class="card-set-info-shift">
					<CardSetInfo {card} />
				</span>
			</span>
			{#if owner}
				<span class="inline-block" style="font-size: 0.6rem;">
					<CardStrip card={owner} />
				</span>
			{/if}
			{#if metaDisplay}
				<span class="flex flex-wrap items-center justify-center gap-px">
					<DeckbuildingChoiceDisplay investigator={card} meta={metaDisplay} hideIcon />
				</span>
			{/if}
			{#if labels && labels.length > 0}
				<span class="flex flex-wrap items-center justify-center gap-px">
					{#if labels}
						{#each labels as label, idx (idx)}
							<CardLabel {label} />
						{/each}
					{/if}
				</span>
			{/if}
			{@render footer?.()}
		</div>
	{/if}
</div>

<style>
	/*
	120px wide, or a little less when a phone could then fit 3 in a row: the 50px is the page's edge,
	the box around the grid, the 2 gaps between the cards, and a nested group's inset.
	*/
	.fixed-outer-width {
		--scan-width: min(120px, calc((100vw - 50px) / 3));
		--scan-height: calc(var(--scan-width) * 1.4);
		width: var(--scan-width);
	}

	.name-below {
		border-radius: 0px 0px 4px 4px;
		min-height: 2.5rem;
		font-size: 0.7rem;
		line-height: 1;
	}

	.fixed-size-card {
		width: var(--scan-width);
		height: var(--scan-height);
		border-radius: 6px;
	}

	.horizontal-card-container {
		display: flex;
		flex-direction: column;
		gap: 0;
		align-items: center;
		justify-content: center;
		height: var(--scan-height);
	}

	.horizontal-card {
		width: calc(var(--scan-width) * 115 / 120);
		height: calc(var(--scan-height) * 82 / 168);
		border-radius: 6px;
	}

	.cast-shadow {
		box-shadow: 0px -4px 4px rgba(0, 0, 0, 0.5);
	}

	.not-front {
		filter: brightness(0.8);
	}

	.card-set-info-shift {
		display: inline-block;
		transform: translateY(-0.1em);
	}
</style>
