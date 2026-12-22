<!--
@component
The heading of a group of cards: its name, how many cards are in it, and the product or slot icon
when the group is one product or one slot.
-->
<script lang="ts">
	import { fly } from 'svelte/transition';
	import {
		type RecursivelyGroupedCardItem,
		cardCountResolver,
		countRecursivelyGroupedCards
	} from './card-item.js';
	import clsx from 'clsx';
	import { ProductIcon } from '@5argon/arkham-icon';
	import ImageIconAssetSlots from './ImageIconAssetSlots.svelte';

	interface Prop {
		group: RecursivelyGroupedCardItem;
		animationDelayIndex: number;
		small?: boolean;
	}
	const { group, animationDelayIndex, small }: Prop = $props();
	const count = $derived(
		group.items.reduce((acc, item) => acc + countRecursivelyGroupedCards(item), 0)
	);
</script>

<div
	class={clsx(
		'flex items-center text-black dark:text-white',
		small
			? 'small my-1 border-b border-black/10 text-xs leading-none dark:border-white/10'
			: 'from-primary-300/50 dark:from-primary-400/50 via-primary-200/50 dark:via-primary-600/50 my-2 max-w-lg rounded bg-linear-to-r from-20% via-60% pl-2 text-xs '
	)}
	in:fly|global={{ duration: 150, x: -20, delay: animationDelayIndex * 100 }}
>
	{#if group.product}
		<span class="mr-1 inline-flex items-center">
			<ProductIcon product={group.product} />
		</span>
	{/if}
	{#if group.slot}
		<span class="mr-1 inline-flex items-center">
			<ImageIconAssetSlots slots={[group.slot]} />
		</span>
	{/if}
	<span>{group.name}</span>
	<span class="count-text text-primary-500 dark:text-primary-300 ml-1"
		>({cardCountResolver.resolve(count)})</span
	>
</div>

<style>
	.count-text {
		font-size: 0.5rem;
	}
</style>
