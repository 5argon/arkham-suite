<!--
@component
Every errata card with both sides, for looking at while writing them and for `yarn render:errata` to draw.
-->
<script lang="ts">
	import { errataPatches, guideErrata } from './errata';
	import { guideFileName, isWide, patchFileName } from './errata-titles';
	import GuideCard from './GuideCard.svelte';
	import PatchCard from './PatchCard.svelte';

	/**
	 * How large the cards are drawn, where 1 is their real size.
	 */
	const { scale }: { scale: number } = $props();

	const sides = ['A', 'B'] as const;
</script>

{#snippet card(file: string, wide: boolean, side: 'A' | 'B', face: import('svelte').Snippet)}
	<div
		class="room"
		style:height="{(wide ? 814 : 1124) * scale}px"
		style:width="{(wide ? 1124 : 814) * scale}px"
	>
		<div data-file={file} data-side={side} data-wide={wide} style:transform="scale({scale})">
			{@render face()}
		</div>
	</div>
{/snippet}

{#each guideErrata as guide (guide.product)}
	<h2>{guideFileName(guide)}</h2>
	<div class="sides">
		{#each sides as side (side)}
			{#snippet face()}<GuideCard {guide} {side} />{/snippet}
			{@render card(guideFileName(guide), true, side, face)}
		{/each}
	</div>
{/each}
{#each errataPatches as patch (patch)}
	<h2>{patchFileName(patch)}</h2>
	<div class="sides">
		{#each sides as side (side)}
			{#snippet face()}<PatchCard {patch} {side} />{/snippet}
			{@render card(patchFileName(patch), side === 'B' || isWide(patch), side, face)}
		{/each}
	</div>
{/each}

<style>
	/* Whole pixels everywhere, so a card is drawn the same whatever comes before it. */
	h2 {
		margin: 24px 0 4px;
		font: 600 16px / 20px sans-serif;
	}

	.sides {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	.room > div {
		width: max-content;
		transform-origin: 0 0;
	}
</style>
