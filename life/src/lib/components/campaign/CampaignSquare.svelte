<!-- @component A campaign as a square of its art, its icon on a bar in the campaign's colour along the bottom. Fills its box; the parent sets the size, corners and border. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { campaignArtUrl, campaignPaletteStyle, campaignProduct } from './campaign-identity';

	let {
		campaignCode,
		dimmed = false,
		compact = false,
		children
	}: {
		campaignCode: string;
		/** Darkened and greyed, for a campaign not reached yet. */
		dimmed?: boolean;
		/** A thinner bar and icon, for small squares. */
		compact?: boolean;
		/** Drawn over the art, e.g. a corner mark. */
		children?: Snippet;
	} = $props();

	const product = $derived(campaignProduct(campaignCode));
</script>

<span style={campaignPaletteStyle(campaignCode)} class="relative block aspect-square">
	<img
		src={campaignArtUrl(campaignCode)}
		alt=""
		loading="lazy"
		class="size-full object-cover {dimmed ? 'brightness-[.35] grayscale' : ''}"
	/>
	{#if product != null}
		<span
			class="absolute inset-x-0 bottom-0 flex items-center bg-(--campaign-badge) text-white {compact
				? 'h-4 px-1 text-[10px]'
				: 'h-6 px-1.5 text-sm'} {dimmed ? 'brightness-50 grayscale' : ''}"
		>
			<ProductIcon {product} />
		</span>
	{/if}
	{@render children?.()}
</span>
