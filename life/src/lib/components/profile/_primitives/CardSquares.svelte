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
	import { cardByCode } from '$lib/card-data';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import TipCardSquare from './TipCardSquare.svelte';

	let { items }: { items: CardSquareItem[] } = $props();

	const shown = $derived(
		items.flatMap((item) => {
			const card = cardByCode(item.code);
			return card ? [{ item, card }] : [];
		})
	);
	const tip = new HoverTipState();
</script>

<div class="flex flex-wrap gap-1.5">
	{#each shown as { item, card } (item.code)}
		<TipCardSquare {card} {tip} detail={item.detail} count={item.count} greyedOut={!item.count} />
	{/each}
</div>

<HoverTip {tip} />
