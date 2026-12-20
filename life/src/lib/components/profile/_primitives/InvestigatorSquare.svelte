<!-- @component An investigator's card square with a count under it (none at all without `count`), greyed out when never played, a parallel one marked with the Parallel Investigators icon. Hovers to the card line with an optional line under it, and links to their page when given `href`. -->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import { Product } from '@5argon/arkham-kohaku';
	import { CardSquare, CardSquareCount } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import type { HoverTipState } from './hover-tip.svelte';

	let {
		code,
		href,
		count,
		dim = false,
		detail,
		tip,
		onclick
	}: {
		code: string;
		/** Where the square leads; without it, a square with `onclick` is a button and one without is
		 *  only a picture. */
		href?: string;
		/** Under the square; a square without it has no count row. */
		count?: number | string | null;
		/** Greyed out: never played. */
		dim?: boolean;
		/** Under the card line on hover. */
		detail?: string;
		/** The widget's shared tooltip; render it once with `<HoverTip {tip} />`. */
		tip: HoverTipState;
		onclick?: () => void;
	} = $props();

	const card = $derived(cardByCode(code));
</script>

{#if card}
	<div class="flex flex-col items-center">
		<svelte:element
			this={href ? 'a' : onclick ? 'button' : 'span'}
			{href}
			type={!href && onclick ? 'button' : undefined}
			role={!href && !onclick ? 'img' : undefined}
			aria-label={investigatorName(code)}
			class="relative block {href || onclick ? 'cursor-pointer hover:brightness-120' : ''}"
			{onclick}
			onmouseenter={(e: MouseEvent) => tip.showCard(card, e, detail)}
			onmouseleave={tip.hide}
		>
			<CardSquare {card} greyedOut={dim} />
			{#if card.product === Product.ParallelInvestigators}
				<!-- Its square art matches the original's, so the icon tells them apart. -->
				<span
					class="absolute top-0 right-0 flex rounded-bl bg-black/70 p-0.5 text-[0.7rem] leading-none text-white"
				>
					<ProductIcon product={Product.ParallelInvestigators} />
				</span>
			{/if}
		</svelte:element>
		{#if count !== undefined}<CardSquareCount {count} />{/if}
	</div>
{/if}
