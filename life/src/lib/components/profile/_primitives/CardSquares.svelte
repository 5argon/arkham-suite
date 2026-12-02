<!-- @component A row of CardSquare with their counts on them, greyed out at zero. Hovering one shows its card line and a line under it. -->
<script lang="ts" module>
	export interface CardSquareItem {
		code: string;
		count: number;
		/** Under the card line on hover. */
		detail?: string;
	}
</script>

<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import { CardLine, CardSquare, HoverTooltip } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';

	let { items }: { items: CardSquareItem[] } = $props();

	const shown = $derived(
		items.flatMap((item) => {
			const card = cardByCode(item.code);
			return card ? [{ item, card }] : [];
		})
	);
	let hovered = $state<{ item: CardSquareItem; card: Card; el: HTMLElement } | null>(null);
</script>

<div class="flex flex-wrap gap-1.5">
	{#each shown as { item, card } (item.code)}
		<span
			role="img"
			aria-label="{card.name}{item.detail ? ` — ${item.detail}` : ''}"
			class={item.count ? '' : 'grayscale'}
			onmouseenter={(e) => (hovered = { item, card, el: e.currentTarget as HTMLElement })}
			onmouseleave={() => (hovered = null)}
		>
			<CardSquare {card} count={item.count} greyedOut={!item.count} />
		</span>
	{/each}
</div>

<HoverTooltip visible={!!hovered} referenceElement={hovered?.el}>
	{#if hovered}
		<div class="py-1 text-xs text-neutral-900 dark:text-neutral-100">
			<CardLine card={hovered.card} hideQuantity />
			{#if hovered.item.detail}
				<p class="mt-1 text-neutral-600 dark:text-neutral-300">{hovered.item.detail}</p>
			{/if}
		</div>
	{/if}
</HoverTooltip>
