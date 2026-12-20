<!--
@component
A card as a thin strip of its art, framed in its class color, with its level as dots. Always 66 by
24 px.
-->
<script lang="ts">
	import { getCardImagePath } from './image.js';
	import { getCardFrameAccentClass, getCardFrameClass } from './coloring.js';
	import { card as cardUtil, type Card, type DecodedMeta } from '@5argon/arkham-kohaku';
	import clsx from 'clsx';
	import LevelPips from './LevelPips.svelte';

	interface Prop {
		card: Card;

		/**
		 * Used to resolve customizable card's level. Otherwise it will be 0.
		 */
		meta?: DecodedMeta;

		greyedOut?: boolean;
	}

	const { card, meta, greyedOut }: Prop = $props();
	const completePath = $derived(getCardImagePath(card.code, 'strip'));

	const borderColorClass = $derived(getCardFrameClass(card));
	const borderAccentClass = $derived(getCardFrameAccentClass(card));
</script>

<div
	class={clsx('border-wrapper-left-extend relative', borderAccentClass, greyedOut && 'opacity-40')}
>
	<div class={clsx('border-wrapper', borderColorClass)}>
		<div class="border-inner relative">
			<div class="absolute flex origin-left translate-x-px -translate-y-px scale-50">
				<LevelPips
					keepWhite
					xp={meta ? (cardUtil.resolveCustomizableLevel(card, meta) ?? 0) : (card.xp ?? 0)}
					shadowed
				/>
			</div>
			<img
				class="h-[20px] w-[58px] object-cover"
				src={completePath}
				alt={card.name}
				draggable="false"
			/>
		</div>
	</div>
</div>

<style>
	.border-wrapper-left-extend {
		border-left-width: 4px;
		width: 66px;
		height: 24px;
	}

	.border-wrapper {
		border-width: 1px;
	}

	.border-inner {
		border: 1px solid white;
	}
</style>
