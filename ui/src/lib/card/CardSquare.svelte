<!--
@component
A card as a square of its art, framed in its class color, with its level as dots. The art is 32 px wide,
or 20 px when `small`.
-->
<script lang="ts">
	import { getCardImagePath } from './image.js';
	import { getCardFrameAccentClass, getCardFrameClass } from './coloring.js';
	import { card as cardUtil, type Card, type DecodedMeta } from '@5argon/arkham-kohaku';
	import clsx from 'clsx';
	import LevelPips from './LevelPips.svelte';

	interface Prop {
		card: Card;
		small?: boolean;

		/**
		 * Used to resolve customizable card's level. Otherwise it will be 0.
		 */
		meta?: DecodedMeta;

		/**
		 * Whether this card should be displayed as greyed out.
		 */
		greyedOut?: boolean;
	}

	const { card, small, meta, greyedOut }: Prop = $props();
	const completePath = $derived(getCardImagePath(card.code, 'square'));

	const borderColorClass = $derived(getCardFrameClass(card));
	const borderAccentClass = $derived(getCardFrameAccentClass(card));
</script>

{#snippet inside()}
	<div>
		<div
			class={clsx(
				small ? 'origin-left translate-x-[1px] -translate-y-[1px] scale-50' : '',
				'absolute flex'
			)}
		>
			<LevelPips
				keepWhite
				xp={meta ? (cardUtil.resolveCustomizableLevel(card, meta) ?? 0) : (card.xp ?? 0)}
				shadowed
			/>
		</div>
		<img
			class={clsx(small ? 'h-5 w-5' : 'h-8 w-8', greyedOut && '')}
			src={completePath}
			alt={card.name}
		/>
	</div>
{/snippet}

<div
	class={clsx(
		'w-fit',
		small ? 'border-l-2' : 'border-l-4',
		borderColorClass,
		greyedOut ? 'opacity-20' : ''
	)}
>
	<div class={clsx('border-wrapper', borderAccentClass)}>
		<div class="border-inner relative">
			{@render inside()}
		</div>
	</div>
</div>

<style>
	.border-wrapper {
		border-width: 1px;
	}

	.border-inner {
		border: 1px solid white;
	}
</style>
