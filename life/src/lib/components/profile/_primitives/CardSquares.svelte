<!-- @component A row of small square card arts bordered in their class colour, each with its count in the corner, greyed out at zero. Hovering one shows its card line and a line under it. -->
<script lang="ts" module>
	export interface CardSquare {
		code: string;
		count: number;
		/** Under the card line on hover. */
		detail?: string;
	}
</script>

<script lang="ts">
	import { CardLine, getCardImagePath, HoverTooltip } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { cardClasses } from '$lib/campaign/decks/card-identity';
	import { classTone } from './class-tone';

	let {
		items,
		size = 'h-11 w-11'
	}: {
		items: CardSquare[];
		/** Tailwind height and width classes. */
		size?: string;
	} = $props();

	let hovered = $state<{ item: CardSquare; el: HTMLElement } | null>(null);
	const hoveredCard = $derived(hovered ? cardByCode(hovered.item.code) : undefined);
	const border = (code: string) => {
		const card = cardByCode(code);
		return classTone(card ? cardClasses(card)[0] : undefined).border;
	};
</script>

<div class="flex flex-wrap gap-1.5">
	{#each items as item (item.code)}
		<span
			role="img"
			aria-label="{cardByCode(item.code)?.name ?? item.code}{item.detail
				? ` — ${item.detail}`
				: ''}"
			class="{size} {border(item.code)} relative block shrink-0 overflow-hidden rounded border-2"
			onmouseenter={(e) => (hovered = { item, el: e.currentTarget as HTMLElement })}
			onmouseleave={() => (hovered = null)}
		>
			<img
				src={getCardImagePath(item.code, 'square')}
				alt=""
				loading="lazy"
				class="h-full w-full object-cover {item.count ? '' : 'opacity-30 grayscale'}"
			/>
			{#if item.count}
				<span
					class="bg-primary-700/90 absolute right-0 bottom-0 rounded-tl px-1 text-[0.65rem] leading-tight font-bold text-white tabular-nums"
				>
					{item.count}
				</span>
			{/if}
		</span>
	{/each}
</div>

<HoverTooltip visible={!!hoveredCard} referenceElement={hovered?.el}>
	{#if hovered && hoveredCard}
		<div class="py-1 text-xs text-neutral-900 dark:text-neutral-100">
			<CardLine card={hoveredCard} hideQuantity />
			{#if hovered.item.detail}
				<p class="mt-1 text-neutral-600 dark:text-neutral-300">{hovered.item.detail}</p>
			{/if}
		</div>
	{/if}
</HoverTooltip>
