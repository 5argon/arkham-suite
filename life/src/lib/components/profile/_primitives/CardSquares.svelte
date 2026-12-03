<!-- @component A row of CardSquare with their counts under them, greyed out at zero. Hovering one shows its card line and a line under it, and clicking one does its `action`. -->
<script lang="ts" module>
	export interface CardSquareItem {
		code: string;
		count: number;
		/** Under the card line on hover. */
		detail?: string;
	}
</script>

<script lang="ts">
	import { CardSquareCount } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import TipCardSquare from './TipCardSquare.svelte';

	let {
		items,
		action
	}: {
		items: CardSquareItem[];
		/** What clicking a square does, undefined for nothing. */
		action?: (item: CardSquareItem) => (() => void) | undefined;
	} = $props();

	const shown = $derived(
		items.flatMap((item) => {
			const card = cardByCode(item.code);
			return card ? [{ item, card }] : [];
		})
	);
	const tip = new HoverTipState();

	function clicked(item: CardSquareItem) {
		const act = action?.(item);
		return act
			? () => {
					tip.hide();
					act();
				}
			: undefined;
	}
</script>

<div class="flex flex-wrap gap-1">
	{#each shown as { item, card } (item.code)}
		<div class="flex flex-col items-center">
			<TipCardSquare
				{card}
				{tip}
				detail={item.detail}
				greyedOut={!item.count}
				onclick={clicked(item)}
			/>
			<CardSquareCount count={item.count} />
		</div>
	{/each}
</div>

<HoverTip {tip} />
