<!-- @component A CardSquare that hovers to its card line through a shared HoverTipState, with an optional line under it; a button with `onclick`. -->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import { CardSquare } from '@5argon/arkham-life-ui';
	import type { HoverTipState } from './hover-tip.svelte';

	let {
		card,
		tip,
		detail,
		count,
		greyedOut = false,
		small = false,
		onclick
	}: {
		card: Card;
		/** The widget's shared tooltip; render it once with `<HoverTip {tip} />`. */
		tip: HoverTipState;
		/** Under the card line on hover. */
		detail?: string;
		count?: number;
		greyedOut?: boolean;
		small?: boolean;
		onclick?: () => void;
	} = $props();

	const label = $derived(`${card.name}${detail ? ` — ${detail}` : ''}`);
</script>

{#if onclick}
	<button
		type="button"
		aria-haspopup="dialog"
		aria-label={label}
		class="shrink-0 cursor-pointer hover:brightness-120"
		{onclick}
		onmouseenter={(e) => tip.showCard(card, e, detail)}
		onmouseleave={tip.hide}
	>
		<CardSquare {card} {count} {greyedOut} {small} />
	</button>
{:else}
	<span
		role="img"
		aria-label={label}
		class="shrink-0 {greyedOut ? 'grayscale' : ''}"
		onmouseenter={(e) => tip.showCard(card, e, detail)}
		onmouseleave={tip.hide}
	>
		<CardSquare {card} {count} {greyedOut} {small} />
	</span>
{/if}
